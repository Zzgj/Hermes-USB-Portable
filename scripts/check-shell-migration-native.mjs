// Explicit native acceptance entry. Creates its OWN fixture, never accepts an
// existing installation root. Trusted external Node/Python installation required.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,readdir,lstat,rm,realpath} from 'node:fs/promises';
import {join,dirname,isAbsolute,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {inspectLegacyShellMigration} from './shell-migration-inspect.mjs';
const kit=fileURLToPath(new URL('../',import.meta.url));
const REFERENCE='26201cb176b5bc1e209d3459d8e17d9db2b4e92fd3bea5980acfb415a153a7bb';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const fail=reason=>{throw new Error(reason);};
export async function readNativeFixtureSources(){
 const bytes=await readFile(join(kit,'manifests/shell-migration-bete001.json'));
 if(hash(bytes)!==REFERENCE)fail('NATIVE_REFERENCE_CHANGED');
 const reference=JSON.parse(bytes),files=[];
 for(const entry of reference.files){
  const path=join(kit,'fixtures/legacy-static',entry.path),info=await lstat(path);
  if(!info.isFile()||info.isSymbolicLink()||info.size>2*1024*1024)fail('NATIVE_FIXTURE_INVALID');
  const bytes=await readFile(path),normalized=entry.comparison==='utf8-lf'?Buffer.from(new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r\n/g,'\n')):bytes;
  if(hash(normalized)!==entry.sha256)fail('NATIVE_FIXTURE_CHANGED');
  files.push({path:entry.path,bytes});
 }
 return {reference,files};
}
async function inventory(root,prefix=''){
 const result={};for(const name of await readdir(join(root,prefix))){
  const path=prefix?prefix+'/'+name:name,info=await lstat(join(root,path));
  if(info.isSymbolicLink())fail('NATIVE_FIXTURE_CHANGED');
  if(info.isDirectory())Object.assign(result,await inventory(root,path));
  else if(info.isFile())result[path]=hash(await readFile(join(root,path)));
  else fail('NATIVE_FIXTURE_CHANGED');
 }return result;
}
export async function runNativeMigrationCheck({approved=false,python,scratch}={}){
 if(!approved)fail('NATIVE_APPROVAL_REQUIRED');
 if(process.platform!=='win32')fail('NATIVE_WINDOWS_REQUIRED');
 if(typeof python!=='string'||!isAbsolute(python)||typeof scratch!=='string'||!isAbsolute(scratch))fail('NATIVE_EXTERNAL_TOOLS_REQUIRED');
 const {reference,files}=await readNativeFixtureSources();
 const parent=await realpath(scratch);if(!(await lstat(parent)).isDirectory())fail('NATIVE_SCRATCH_INVALID');
 const root=await mkdtemp(join(parent,'migration-native-')),checks=[];
 let success=false;
 try{
  const put=async(path,data)=>{await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),data);};
  const payload=[];
  for(const file of files){await put(file.path,file.bytes);payload.push({path:file.path,size:file.bytes.length,sha256:hash(file.bytes)});}
  for(const [path,bytes] of [['workbench/dist/index.html',Buffer.from('<script src="./assets/app.js"></script>')],['workbench/dist/assets/app.js',Buffer.from('// synthetic native acceptance asset')]]){
   await put(path,bytes);payload.push({path,size:bytes.length,sha256:hash(bytes)});
  }
  const lock=Buffer.from(JSON.stringify({experimental_native:{schema:1,projectCommit:reference.projectCommit,release_ready:false,entryScope:'cli-and-dashboard'}}));
  await put('manifests/runtime-components.windows-x64.json',lock);await put('.cache/runtimes/windows-x64/ready.flag',hash(lock)+'\n');
  await put('data/.env','SYNTHETIC_PRIVATE_NATIVE_FIXTURE');
  const receipt={schema:1,status:'prepared-not-accepted',projectCommit:reference.projectCommit,baseline:reference.kernelCommit,release_ready:false,entryScope:'cli-and-dashboard',componentLockSha256:hash(lock),payload};
  const save=()=>put('logs/diagnostics/native-experiment-preparation.json',JSON.stringify(receipt));await save();
  const before=await inventory(root),inspect=()=>inspectLegacyShellMigration(root,{experimentalWindowsPython:python});
  const result=await inspect();assert.equal(result.status,'legacy-identity-observed-not-authorized');assert.equal(result.canApply,false);assert.equal(result.release_ready,false);assert.equal(result.staticFiles,reference.files.length);assert.equal(result.quiescenceVerified,false);
  assert.equal(JSON.stringify(result).includes('SYNTHETIC_PRIVATE'),false);assert.deepEqual(await inventory(root),before);checks.push('native-inspector-readonly-roundtrip');
  await mkdir(join(root,'data/.p2-manager-lock'));await assert.rejects(inspect(),{message:'MIGRATION_BLOCKED_STATE'});assert.ok((await lstat(join(root,'data/.p2-manager-lock'))).isDirectory());await rm(join(root,'data/.p2-manager-lock'),{recursive:true});checks.push('blocker-retained');
  receipt.payload.unshift({path:'data/.env',size:0,sha256:hash('')});await save();await assert.rejects(inspect(),{message:'MIGRATION_RECEIPT_PATH_REJECTED'});receipt.payload.shift();await save();checks.push('private-receipt-path-refused');
  const path='workbench/scripts/launch-managed.mjs',original=files.find(file=>file.path===path).bytes,entry=payload.find(file=>file.path===path),saved={...entry},changed=Buffer.from('// synthetic altered executable');
  await put(path,changed);Object.assign(entry,{size:changed.length,sha256:hash(changed)});await save();await assert.rejects(inspect(),{message:'MIGRATION_BASELINE_MISMATCH'});await put(path,original);Object.assign(entry,saved);await save();checks.push('rewritten-receipt-cannot-authorize-code');
  await assert.rejects(inspectLegacyShellMigration(root),{message:'MIGRATION_CONFINED_READER_UNAVAILABLE'});checks.push('default-windows-entry-still-refused');
  assert.deepEqual(await inventory(root),before);
  await rm(root,{recursive:true});success=true;
  return {schema:1,method:'MIGRATION-16-native-inspector-1',status:'limited-native-checks-passed',checks,cleaned:true,canApply:false,release_ready:false,notCovered:['reparse-and-directory-replacement','path-aliases','forced-process-termination','maintenance','migration-writer','power-loss']};
 }catch(error){
  // Unknown child cleanup never authorizes deleting its fixture. Leave only
  // synthetic data in the owned directory; never publish raw exception text.
  return {schema:1,method:'MIGRATION-16-native-inspector-1',status:'failed',checks,reason:/^MIGRATION_[A-Z_]+$/.test(error?.message??'')?error.message:'NATIVE_CHECK_FAILED',cleaned:success,retainedFixture:true,canApply:false,release_ready:false};
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const args=process.argv.slice(2);if(args.length!==5||args[0]!=='--approved'||args[1]!=='--python'||args[3]!=='--scratch')fail('NATIVE_USAGE');
  const report=await runNativeMigrationCheck({approved:true,python:args[2],scratch:args[4]});console.log(JSON.stringify(report));if(report.status!=='limited-native-checks-passed')process.exitCode=1;
 }catch(error){console.log(JSON.stringify({schema:1,status:'refused',reason:/^NATIVE_[A-Z_]+$/.test(error?.message??'')?error.message:'NATIVE_CHECK_FAILED',canApply:false,release_ready:false}));process.exitCode=1;}
}
