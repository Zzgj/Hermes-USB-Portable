import nodeTest from 'node:test';
import assert from 'node:assert/strict';
import fs,{mkdtemp,mkdir,readFile,writeFile,rm,symlink,readdir,lstat,rename} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {inspectLegacyShellMigration} from '../../scripts/shell-migration-inspect.mjs';
import {openMigrationRoot} from '../../scripts/shell-migration-reader.mjs';
const test=(name,run)=>nodeTest(name,{skip:process.platform!=='linux'},run);
const repository=fileURLToPath(new URL('../../',import.meta.url));
const reference=JSON.parse(await readFile(join(repository,'manifests/shell-migration-bete001.json')));
const gitSource=process.env.MIGRATION_GIT_SOURCE??repository;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=new Map(reference.files.map(file=>[file.path,execFileSync('git',['-C',gitSource,'show',reference.projectCommit+':'+file.path],{maxBuffer:2*1024*1024})]));
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'migration-inspect-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const put=async(path,data)=>{await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),data);};
 const payload=[];
 for(const [path,bytes] of baseline){await put(path,bytes);payload.push({path,size:bytes.length,sha256:hash(bytes)});}
 for(const [path,bytes] of [['workbench/dist/index.html',Buffer.from('<script src="./assets/app.js"></script>')],['workbench/dist/assets/app.js',Buffer.from('// synthetic legacy built asset')]]){await put(path,bytes);payload.push({path,size:bytes.length,sha256:hash(bytes)});}
 const lock=Buffer.from(JSON.stringify({experimental_native:{schema:1,projectCommit:reference.projectCommit,release_ready:false,entryScope:'cli-and-dashboard'}}));
 await put('manifests/runtime-components.windows-x64.json',lock);await put('.cache/runtimes/windows-x64/ready.flag',hash(lock)+'\n');
 await put('data/.env','SYNTHETIC_PRIVATE_MUST_NOT_BE_REPORTED');
 const receipt={schema:1,status:'prepared-not-accepted',projectCommit:reference.projectCommit,baseline:reference.kernelCommit,release_ready:false,entryScope:'cli-and-dashboard',componentLockSha256:hash(lock),payload};
 const save=()=>put('logs/diagnostics/native-experiment-preparation.json',JSON.stringify(receipt));await save();
 return {root,put,receipt,save};
}
async function inventory(root,prefix=''){
 const result={};for(const name of await readdir(join(root,prefix))){const path=prefix?prefix+'/'+name:name,info=await lstat(join(root,path));if(info.isDirectory())Object.assign(result,await inventory(root,path));else result[path]=hash(await readFile(join(root,path)));}return result;
}
test('old published static bytes and receipt match without authorizing migration or writing target',async t=>{
 const f=await fixture(t),before=await inventory(f.root),result=await inspectLegacyShellMigration(f.root);
 assert.equal(result.status,'legacy-identity-observed-not-authorized');assert.equal(result.staticFiles,reference.files.length);
 assert.equal(result.assetFiles,2);assert.equal(result.canApply,false);assert.equal(result.quiescenceVerified,false);assert.equal(result.kernelAndRuntimeVerified,false);
 assert.deepEqual(await inventory(f.root),before);assert.equal(JSON.stringify(result).includes('SYNTHETIC_PRIVATE'),false);assert.equal(JSON.stringify(result).includes(f.root),false);
});
test('receipt cannot authorize modified executable bytes even after its hash is rewritten',async t=>{
 const f=await fixture(t),path='workbench/scripts/launch-managed.mjs',bytes=Buffer.from('// changed executable');await f.put(path,bytes);
 Object.assign(f.receipt.payload.find(entry=>entry.path===path),{size:bytes.length,sha256:hash(bytes)});await f.save();
 await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_BASELINE_MISMATCH/);
});
test('receipt paths reject private data and traversal before following payload entries',async t=>{
 for(const path of ['data/.env','../outside.js','workbench/dist/../../data/config.yaml']){
  const f=await fixture(t);f.receipt.payload.unshift({path,size:0,sha256:hash('')});await f.save();
  await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_RECEIPT_PATH_REJECTED/);
 }
});
test('blocked state is never reclaimed and cannot be treated as an idle installation',async t=>{
 const f=await fixture(t);await mkdir(join(f.root,'data/.p2-manager-lock'));
 await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_BLOCKED_STATE/);
 assert.equal((await lstat(join(f.root,'data/.p2-manager-lock'))).isDirectory(),true);
});
test('linked payload is refused rather than read outside the target',async t=>{
 const f=await fixture(t),path=join(f.root,'workbench/dist/assets/app.js');await rm(path);
 await symlink(join(f.root,'data/.env'),path);
 await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_LINK_REJECTED/);
});
test('missing baseline entry and malformed receipt fail closed',async t=>{
 const f=await fixture(t);f.receipt.payload.shift();await f.save();
 await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_RECEIPT_INCOMPLETE/);
 await f.put('logs/diagnostics/native-experiment-preparation.json','not-json');
 await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_RECORD_INVALID/);
});
test('CLI exposes only inspect mode and fixed refusal categories, never target paths',async t=>{
 const f=await fixture(t),script=join(repository,'scripts/shell-migration-inspect.mjs');
 const output=execFileSync(process.execPath,[script,'--inspect',f.root],{timeout:10000,encoding:'utf8'});
 assert.equal(JSON.parse(output).canApply,false);assert.equal(output.includes(f.root),false);
 let error;try{execFileSync(process.execPath,[script,'--apply',f.root],{timeout:10000,encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch(caught){error=caught;}
 assert.equal(error?.status,1);assert.deepEqual(JSON.parse(error.stdout),{schema:1,status:'refused',reason:'MIGRATION_USAGE',canApply:false,release_ready:false});
});

for(const when of ['before-directory-open','after-directory-open'])test('descriptor-bound reader never opens or reads outside file during '+when,async t=>{
 const f=await fixture(t),outside=await mkdtemp(join(tmpdir(),'migration-outside-'));
 t.after(()=>rm(outside,{recursive:true,force:true}));await writeFile(join(outside,'app.js'),'SYNTHETIC_OUTSIDE_PRIVATE');
 const privateIdentity=await lstat(join(outside,'app.js')),originalOpen=fs.open;
 let injected=false,outsideOpens=0,outsideReads=0;
 const swap=async()=>{injected=true;await rename(join(f.root,'workbench/dist/assets'),join(f.root,'saved-assets'));await symlink(outside,join(f.root,'workbench/dist/assets'));};
 fs.open=async function(path,...args){
  const inject=!injected&&String(path).endsWith('/assets');
  if(inject&&when==='before-directory-open')await swap();
  const handle=await originalOpen.call(this,path,...args);
  const identity=await handle.stat();
  if(identity.dev===privateIdentity.dev&&identity.ino===privateIdentity.ino){outsideOpens++;const originalRead=handle.read.bind(handle);handle.read=async(...values)=>{outsideReads++;return originalRead(...values);};}
  if(inject&&when==='after-directory-open')await swap();
  return handle;
 };
 try{await assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_LINK_REJECTED/);}
 finally{fs.open=originalOpen;}
 assert.equal(injected,true);assert.equal(outsideOpens,0);assert.equal(outsideReads,0);
});

nodeTest('unsupported platform refuses before any target open (simulated platform, not Windows execution)',async()=>{
 const descriptor=Object.getOwnPropertyDescriptor(process,'platform'),originalOpen=fs.open;let opens=0;
 Object.defineProperty(process,'platform',{...descriptor,value:'win32'});fs.open=async()=>{opens++;throw new Error('must not open');};
 try{await assert.rejects(inspectLegacyShellMigration('/synthetic-target'),/MIGRATION_CONFINED_READER_UNAVAILABLE/);}
 finally{Object.defineProperty(process,'platform',descriptor);fs.open=originalOpen;}
 assert.equal(opens,0);
});

// Reject a close after physically closing its owned descriptor, so fault
// injection itself never leaks test resources. Count every remaining attempt.
async function observeCleanup(run,{openFailure,closeFailure}){
 const originalOpen=fs.open,handles=[];let injected=false;
 fs.open=async function(path,...args){
  if(openFailure&&String(path).endsWith(openFailure))throw new Error('synthetic-open-failure');
  const handle=await originalOpen.call(this,path,...args),originalClose=handle.close.bind(handle);
  const entry={handle,originalClose,attempts:0};handles.push(entry);
  handle.close=async()=>{entry.attempts++;await originalClose();if(!injected&&String(path).endsWith(closeFailure)){injected=true;throw new Error('synthetic-close-failure');}};
  return handle;
 };
 try{
  await run();assert.equal(injected,true);assert.ok(handles.length>1);
  for(const entry of handles){assert.equal(entry.attempts,1);assert.equal(entry.handle.fd,-1);}
 }finally{fs.open=originalOpen;for(const entry of handles)if(entry.handle.fd!==-1)await entry.originalClose();}
}
test('root descent failure attempts all owned closes even when one close reports failure',async t=>{
 const f=await fixture(t);
 await observeCleanup(()=>assert.rejects(openMigrationRoot(join(f.root,'missing-component')),/MIGRATION_CLOSE_FAILED/),{openFailure:'/missing-component',closeFailure:'/'+f.root.split('/').at(-1)});
});
test('payload cleanup failure still closes remaining file parents and root handles',async t=>{
 const f=await fixture(t);
 await observeCleanup(()=>assert.rejects(inspectLegacyShellMigration(f.root),/MIGRATION_CLOSE_FAILED/),{closeFailure:'/native-experiment-preparation.json'});
});
test('reader close attempts all root ancestors and refuses reuse after a cleanup failure',async t=>{
 const f=await fixture(t);
 await observeCleanup(async()=>{
  const reader=await openMigrationRoot(f.root);
  await assert.rejects(reader.close(),/MIGRATION_CLOSE_FAILED/);
  await assert.rejects(reader.read('data/.env',4096),/MIGRATION_READER_CLOSED/);
 },{closeFailure:'/'+f.root.split('/').at(-1)});
});
