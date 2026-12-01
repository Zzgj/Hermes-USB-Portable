import nodeTest from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {constants as C} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {beginLegacyMaintenance} from '../../scripts/shell-migration-maintenance.mjs';
const test=(name,run)=>nodeTest(name,{skip:process.platform!=='linux',timeout:10000},run);
const repo=fileURLToPath(new URL('../../',import.meta.url)),git=process.env.MIGRATION_GIT_SOURCE??repo;
const reference=JSON.parse(await fs.readFile(join(repo,'manifests/shell-migration-bete001.json')));
const hash=b=>createHash('sha256').update(b).digest('hex');
const baseline=new Map(reference.files.map(f=>[f.path,execFileSync('git',['-C',git,'show',reference.projectCommit+':'+f.path],{maxBuffer:2*1024*1024})]));
async function fixture(t){
 const root=await fs.mkdtemp(join(tmpdir(),'migration-maintenance-'));t.after(()=>fs.rm(root,{recursive:true,force:true}));
 const put=async(path,data)=>{await fs.mkdir(dirname(join(root,path)),{recursive:true});await fs.writeFile(join(root,path),data);};
 const payload=[];for(const [path,bytes] of baseline){await put(path,bytes);payload.push({path,size:bytes.length,sha256:hash(bytes)});}
 for(const [path,bytes] of [['workbench/dist/index.html',Buffer.from('<script src="./assets/app.js"></script>')],['workbench/dist/assets/app.js',Buffer.from('// synthetic')]]){await put(path,bytes);payload.push({path,size:bytes.length,sha256:hash(bytes)});}
 const lock=Buffer.from(JSON.stringify({experimental_native:{schema:1,projectCommit:reference.projectCommit,release_ready:false,entryScope:'cli-and-dashboard'}}));
 await put('manifests/runtime-components.windows-x64.json',lock);await put('.cache/runtimes/windows-x64/ready.flag',hash(lock)+'\n');await put('data/.env','SYNTHETIC_PRIVATE');
 await put('logs/diagnostics/native-experiment-preparation.json',JSON.stringify({schema:1,status:'prepared-not-accepted',projectCommit:reference.projectCommit,baseline:reference.kernelCommit,release_ready:false,entryScope:'cli-and-dashboard',componentLockSha256:hash(lock),payload}));
 const old=async name=>import(pathToFileURL(join(root,'workbench/scripts',name+'.mjs')).href);
 return {root,put,old};
}
async function inventory(root,prefix=''){
 const value={};for(const name of await fs.readdir(join(root,prefix))){const p=prefix?prefix+'/'+name:name,info=await fs.lstat(join(root,p));if(info.isDirectory())Object.assign(value,await inventory(root,p));else if(info.isSymbolicLink())value[p]='LINK';else value[p]=hash(await fs.readFile(join(root,p)));}return value;
}
nodeTest('maintenance is explicit and Windows refuses before target opens (platform branch simulation only)',async()=>{
 const platform=Object.getOwnPropertyDescriptor(process,'platform'),open=fs.open;let opens=0;
 fs.open=async()=>{opens++;throw new Error('unexpected-open');};
 try{
  await assert.rejects(beginLegacyMaintenance('/synthetic'),{message:'MIGRATION_MAINTENANCE_UNAVAILABLE'});
  Object.defineProperty(process,'platform',{...platform,value:'win32'});
  await assert.rejects(beginLegacyMaintenance('/synthetic',{experimental:true}),{message:'MIGRATION_MAINTENANCE_UNAVAILABLE'});assert.equal(opens,0);
 }finally{Object.defineProperty(process,'platform',platform);fs.open=open;}
});
test('real old guard and startup callers remain blocked after abort; payload bytes are preserved',async t=>{
 const f=await fixture(t),before=await inventory(f.root),home=join(f.root,'data');
 const {assertPortableEntryGuard}=await f.old('portable-entry-guard'),{startManagedInstance}=await f.old('managed-instance'),{createNativeEntryManager}=await f.old('native-entry-manager');
 await assertPortableEntryGuard(f.root,home);let started=0,prepared=0;
 const startProcess=()=>{started++;return {ready:Promise.resolve({}),exited:Promise.resolve({treeExited:true}),stop:async()=>{},state:'closed'};};
 const positive=await startManagedInstance(home,{}, {startProcess});await positive.closed;assert.equal(started,1);started=0;
 const maintenance=await beginLegacyMaintenance(f.root,{experimental:true});
 try{
  assert.equal((await maintenance.check()).canApply,false);assert.equal(maintenance.status().quiescenceVerified,false);
  await assert.rejects(assertPortableEntryGuard(f.root,home),{message:'INTERRUPTED_INSTALL_REQUIRES_RECOVERY'});
  await assert.rejects(startManagedInstance(home,{}, {startProcess}),{message:'INSTANCE_LOCKED'});
  const manager=await createNativeEntryManager({home,adapters:{cli:{prepare:async()=>{prepared++;return {start:startProcess};}}}});
  await assert.rejects(manager.start('cli'));assert.equal(started,0);assert.equal(prepared,0);
  const during=await inventory(f.root);assert.equal(during['data/.env'],before['data/.env']);
  const added=Object.keys(during).filter(p=>!(p in before)).sort();assert.deepEqual(added,['data/.p2-manager-lock','logs/diagnostics/p2-install-active.json']);
  for(const p of Object.keys(before))assert.equal(during[p],before[p]);
 }finally{await maintenance.abort();}
 assert.equal(maintenance.status().state,'retained');assert.equal(maintenance.status().closeConfirmed,true);assert.equal(maintenance.status().recoveryRequired,true);await maintenance.abort();
 const after=await inventory(f.root);for(const p of Object.keys(before))assert.equal(after[p],before[p]);
 assert.ok(after['data/.p2-manager-lock']);assert.ok(after['logs/diagnostics/p2-install-active.json']);
 await assert.rejects(assertPortableEntryGuard(f.root,home),{message:'INTERRUPTED_INSTALL_REQUIRES_RECOVERY'});
 await assert.rejects(maintenance.check(),{message:'MIGRATION_MAINTENANCE_BUSY'});
});
test('bad baseline, existing marker and foreign lock are refused without control or payload writes',async t=>{
 for(const kind of ['baseline','marker','lock']){
  const f=await fixture(t);
  if(kind==='baseline')await f.put('workbench/scripts/launch-managed.mjs','// modified');
  if(kind==='marker')await f.put('logs/diagnostics/p2-install-active.json','FOREIGN_MARKER');
  if(kind==='lock')await f.put('data/.p2-manager-lock/owner.json','FOREIGN_OWNER');
  const before=await inventory(f.root);await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}));assert.deepEqual(await inventory(f.root),before);
 }
});
test('old instance winning the acquisition race is retained and maintenance adds no marker',async t=>{
 const f=await fixture(t),{acquireInstanceLock}=await f.old('instance-lock'),original=fs.open;let foreign,injected=false;
 fs.open=async function(path,flags,...args){if(!injected&&String(path).endsWith('/.p2-manager-lock')&&(flags&C.O_CREAT)){injected=true;foreign=await acquireInstanceLock(join(f.root,'data'));}return original.call(this,path,flags,...args);};
 try{await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}));assert.equal(injected,true);assert.ok(await fs.readFile(join(f.root,'data/.p2-manager-lock/owner.json')));await assert.rejects(fs.stat(join(f.root,'logs/diagnostics/p2-install-active.json')),{code:'ENOENT'});}
 finally{fs.open=original;await foreign?.release();}
});
test('parent replacement after admission cannot redirect control writes into outside directory',async t=>{
 const f=await fixture(t),outside=await fs.mkdtemp(join(tmpdir(),'maintenance-outside-'));t.after(()=>fs.rm(outside,{recursive:true,force:true}));await fs.writeFile(join(outside,'sentinel'),'OUTSIDE');
 const original=fs.open;let injected=false;
 fs.open=async function(path,flags,...args){if(!injected&&String(path).endsWith('/.p2-manager-lock')&&(flags&C.O_CREAT)){injected=true;await fs.rename(join(f.root,'data'),join(f.root,'saved-data'));await fs.symlink(outside,join(f.root,'data'));}return original.call(this,path,flags,...args);};
 try{await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}),{message:'MIGRATION_MAINTENANCE_INCOMPLETE'});assert.equal(injected,true);assert.deepEqual(await fs.readdir(outside),['sentinel']);assert.equal(await fs.readFile(join(outside,'sentinel'),'utf8'),'OUTSIDE');assert.ok((await fs.stat(join(f.root,'saved-data/.p2-manager-lock'))).isFile());}
 finally{fs.open=original;}
});
test('changed owner marker prevents check and abort from deleting foreign records',async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true});await f.put('logs/diagnostics/p2-install-active.json','FOREIGN_MARKER');
 await assert.rejects(m.check(),{message:'MIGRATION_MAINTENANCE_IDENTITY_CHANGED'});await assert.rejects(m.abort(),{message:'MIGRATION_MAINTENANCE_IDENTITY_CHANGED'});
 assert.equal(m.status().state,'retained');assert.equal(await fs.readFile(join(f.root,'logs/diagnostics/p2-install-active.json'),'utf8'),'FOREIGN_MARKER');assert.ok((await fs.stat(join(f.root,'data/.p2-manager-lock'))).isFile());
});
test('partial barrier initialization retains an incomplete file rather than silently unlocking',async t=>{
 const f=await fixture(t),before=await inventory(f.root),original=fs.open;let injected=false;
 fs.open=async function(path,flags,...args){const h=await original.call(this,path,flags,...args);if(String(path).endsWith('/.p2-manager-lock')&&(flags&C.O_CREAT)){h.writeFile=async()=>{injected=true;throw new Error('synthetic-write-failure');};}return h;};
 try{await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}),{message:'MIGRATION_MAINTENANCE_INCOMPLETE'});assert.equal(injected,true);}
 finally{fs.open=original;}
 assert.equal((await fs.stat(join(f.root,'data/.p2-manager-lock'))).size,0);const after=await inventory(f.root);delete after['data/.p2-manager-lock'];assert.deepEqual(after,before);
 await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}),{message:'MIGRATION_BLOCKED_STATE'});
});
test('payload change after barrier acquisition prevents abort from reopening legacy entries',async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true});await f.put('workbench/scripts/launch-managed.mjs','// changed while held');
 await assert.rejects(m.check(),{message:'MIGRATION_LOCAL_CHANGES'});await assert.rejects(m.abort(),{message:'MIGRATION_LOCAL_CHANGES'});
 assert.equal(m.status().state,'retained');assert.ok(await fs.readFile(join(f.root,'logs/diagnostics/p2-install-active.json')));assert.ok((await fs.stat(join(f.root,'data/.p2-manager-lock'))).isFile());
});
test('abort never performs name-based removal, even at a replacement boundary',async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true}),before=await inventory(f.root);
 const unlink=fs.unlink,rmdir=fs.rmdir;let removals=0;
 fs.unlink=async function(path,...args){
  removals++;
  if(String(path).endsWith('/p2-install-active.json'))await f.put('logs/diagnostics/p2-install-active.json','FOREIGN_AT_DELETE');
  return unlink.call(this,path,...args);
 };
 fs.rmdir=async function(path,...args){removals++;return rmdir.call(this,path,...args);};
 try{await m.abort();assert.equal(removals,0);assert.deepEqual(await inventory(f.root),before);}
 finally{fs.unlink=unlink;fs.rmdir=rmdir;}
});
test('close error is latched, all held handles are attempted and control records remain',async t=>{
 const f=await fixture(t),open=fs.open;let injected=false;const held=[];let faultTargets=new Set();
 fs.open=async function(path,...args){
  const h=await open.call(this,path,...args),close=h.close.bind(h),entry={closed:false,attempts:0};held.push(entry);
  h.close=async()=>{entry.attempts++;await close();entry.closed=true;if(faultTargets.has(entry)&&!injected){injected=true;throw new Error('synthetic-close-error');}};
  return h;
 };
 try{
  const m=await beginLegacyMaintenance(f.root,{experimental:true}),pending=held.filter(x=>!x.closed);assert.ok(pending.length>0);faultTargets=new Set(pending);
  const first=m.abort();assert.equal(m.abort(),first);await assert.rejects(first,{message:'MIGRATION_CLOSE_FAILED'});
  assert.equal(injected,true);assert.ok(pending.every(x=>x.closed&&x.attempts===1));
  assert.equal(m.status().state,'close-unconfirmed');assert.equal(m.status().closeConfirmed,false);assert.equal(m.status().recoveryRequired,true);
  const calls=held.reduce((n,x)=>n+x.attempts,0);await assert.rejects(m.abort(),{message:'MIGRATION_CLOSE_FAILED'});assert.equal(held.reduce((n,x)=>n+x.attempts,0),calls);
  assert.ok(await fs.readFile(join(f.root,'logs/diagnostics/p2-install-active.json')));assert.ok(await fs.readFile(join(f.root,'data/.p2-manager-lock')));
 }finally{fs.open=open;}
});

test('review regression: replacement after lock creation cannot acquire a foreign directory',async t=>{
 const f=await fixture(t),lock=join(f.root,'data/.p2-manager-lock'),mkdir=fs.mkdir,open=fs.open;let injected=false,m,failure;
 const replace=async()=>{injected=true;await fs.rename(lock,join(f.root,'data/moved-lock'));await mkdir(lock);await fs.writeFile(join(lock,'foreign'),'FOREIGN');};
 fs.mkdir=async function(path,...args){const result=await mkdir.call(this,path,...args);if(!injected&&String(path).endsWith('/.p2-manager-lock'))await replace();return result;};
 fs.open=async function(path,flags,...args){const h=await open.call(this,path,flags,...args);if(!injected&&String(path).endsWith('/.p2-manager-lock')&&(flags&C.O_CREAT))await replace();return h;};
 try{try{m=await beginLegacyMaintenance(f.root,{experimental:true});}catch(e){failure=e;}finally{if(m)await m.abort();}
  assert.equal(injected,true);assert.ok(failure,'replacement must refuse admission');assert.equal(failure.message,'MIGRATION_MAINTENANCE_INCOMPLETE');
  assert.deepEqual(await fs.readdir(lock),['foreign']);assert.equal(await fs.readFile(join(lock,'foreign'),'utf8'),'FOREIGN');
  await assert.rejects(fs.stat(join(f.root,'logs/diagnostics/p2-install-active.json')),{code:'ENOENT'});
 }finally{fs.mkdir=mkdir;fs.open=open;}
});
test('review regression: a failed check invalidates the barrier evidence and cannot be rearmed',async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true}),path=join(f.root,'logs/diagnostics/p2-install-active.json'),bytes=await fs.readFile(path);
 try{
  await fs.writeFile(path,'CHANGED');await assert.rejects(m.check());
  assert.equal(m.status().barrierEvidence,'invalid');assert.equal(m.status().status,'legacy-entry-barrier-invalid');assert.equal(m.status().canApply,false);
  await fs.writeFile(path,bytes);await assert.rejects(m.check(),{message:'MIGRATION_MAINTENANCE_INVALID'});
 }finally{await fs.writeFile(path,bytes);await m.abort();}
 assert.equal(m.status().barrierEvidence,'invalid');assert.equal(m.status().state,'retained');
});
test('review concurrency: check and abort are mutually exclusive with nonpositive in-flight status',async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true}),open=fs.open;
 let enter,release,checking,armed=true;const entered=new Promise(resolve=>{enter=resolve;}),gate=new Promise(resolve=>{release=resolve;});
 fs.open=async function(...args){if(armed){armed=false;enter();await gate;}return open.apply(this,args);};
 try{
  checking=m.check();await entered;
  assert.equal(m.status().barrierEvidence,'checking');assert.equal(m.status().status,'legacy-entry-barrier-checking');
  await assert.rejects(m.check(),{message:'MIGRATION_MAINTENANCE_BUSY'});await assert.rejects(m.abort(),{message:'MIGRATION_MAINTENANCE_BUSY'});
  release();await checking;assert.equal(m.status().barrierEvidence,'verified');
 }finally{release();await checking?.catch(()=>{});fs.open=open;await m.abort();}
});
test('review concurrency: abort fences check and shares one pending close operation',async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true}),open=fs.open;
 let enter,release,aborting,armed=true;const entered=new Promise(resolve=>{enter=resolve;}),gate=new Promise(resolve=>{release=resolve;});
 fs.open=async function(...args){if(armed){armed=false;enter();await gate;}return open.apply(this,args);};
 try{
  aborting=m.abort();await entered;assert.equal(m.abort(),aborting);
  assert.equal(m.status().state,'aborting');assert.equal(m.status().barrierEvidence,'unverified');
  await assert.rejects(m.check(),{message:'MIGRATION_MAINTENANCE_BUSY'});
  release();await aborting;assert.equal(m.status().state,'retained');assert.equal(m.status().closeConfirmed,true);
 }finally{release();await aborting?.catch(()=>{});fs.open=open;}
});
// All renamed ancestors below are owned fixture directories, never TMPDIR itself.
async function movingFixture(t,level){
 const f=await fixture(t),box=await fs.mkdtemp(join(tmpdir(),'maintenance-path-'));
 t.after(()=>fs.rm(box,{recursive:true,force:true}));
 const parent=join(box,'parent'),root=join(parent,'install');await fs.mkdir(parent);await fs.rename(f.root,root);
 const target=level==='root'?root:parent,moved=target+'-moved',movedRoot=level==='root'?moved:join(moved,'install');
 const replace=async()=>{await fs.rename(target,moved);await fs.mkdir(target);await fs.writeFile(join(target,'sentinel'),'FOREIGN');};
 return {root,movedRoot,target,replace};
}
test('path identity: root or ancestor replaced after inspection refuses before control creation',async t=>{
 for(const level of ['root','ancestor']){
  const f=await movingFixture(t,level),before=await inventory(f.root),open=fs.open;let reads=0,injected=false,m,failure;
  fs.open=async function(path,...args){
   const h=await open.call(this,path,...args);
   if(String(path).endsWith('/ready.flag')&&++reads===2){injected=true;await f.replace();}
   return h;
  };
  try{try{m=await beginLegacyMaintenance(f.root,{experimental:true});}catch(e){failure=e;}finally{if(m)await m.abort();}
   assert.equal(injected,true);assert.ok(failure,'must reject changed input path');
   assert.deepEqual(await inventory(f.movedRoot),before);assert.deepEqual(await fs.readdir(f.target),['sentinel']);
   assert.equal(await fs.readFile(join(f.target,'sentinel'),'utf8'),'FOREIGN');
  }finally{fs.open=open;}
 }
});
test('path identity: replacement after lock write refuses before marker creation',async t=>{
 const f=await movingFixture(t,'ancestor'),open=fs.open;let injected=false,m,failure;
 fs.open=async function(path,flags,...args){
  const h=await open.call(this,path,flags,...args);
  if(String(path).endsWith('/.p2-manager-lock')&&(flags&C.O_CREAT)){
   const write=h.writeFile.bind(h);h.writeFile=async(...values)=>{await write(...values);injected=true;await f.replace();};
  }
  return h;
 };
 try{try{m=await beginLegacyMaintenance(f.root,{experimental:true});}catch(e){failure=e;}finally{if(m)await m.abort();}
  assert.equal(injected,true);assert.equal(failure?.message,'MIGRATION_MAINTENANCE_INCOMPLETE');
  assert.ok((await fs.stat(join(f.movedRoot,'data/.p2-manager-lock'))).isFile());
  await assert.rejects(fs.stat(join(f.movedRoot,'logs/diagnostics/p2-install-active.json')),{code:'ENOENT'});
  assert.deepEqual(await fs.readdir(f.target),['sentinel']);assert.equal(await fs.readFile(join(f.target,'sentinel'),'utf8'),'FOREIGN');
 }finally{fs.open=open;}
});
test('path identity: root or ancestor replacement invalidates check and preserves abort records',async t=>{
 for(const level of ['root','ancestor']){
  const f=await movingFixture(t,level),m=await beginLegacyMaintenance(f.root,{experimental:true}),before=await inventory(f.root);
  await f.replace();
  try{await assert.rejects(m.check());assert.equal(m.status().barrierEvidence,'invalid');}
  finally{await m.abort().catch(()=>{});}
  assert.equal(m.status().state,'retained');assert.equal(m.status().closeConfirmed,true);assert.equal(m.status().barrierEvidence,'invalid');
  assert.deepEqual(await inventory(f.movedRoot),before);assert.deepEqual(await fs.readdir(f.target),['sentinel']);
  assert.equal(await fs.readFile(join(f.target,'sentinel'),'utf8'),'FOREIGN');
 }
});
for(const fault of ['ancestor-check','reader-check','ancestor-abort'])test(`cleanup evidence: ${fault} failure cannot be erased by later successful closes`,async t=>{
 const f=await fixture(t),m=await beginLegacyMaintenance(f.root,{experimental:true}),before=await inventory(f.root),open=fs.open;
 let injected=false,opens=0;
 fs.open=async function(path,flags,...args){
  opens++;const h=await open.call(this,path,flags,...args);
  const target=fault==='reader-check'?String(path).endsWith('/.p2-manager-lock'):Boolean(flags&C.O_DIRECTORY);
  if(!injected&&target){
   injected=true;const close=h.close.bind(h);
   // The real fixture handle is closed to avoid leaking test resources. The
   // production caller sees rejection and must not infer confirmed cleanup.
   h.close=async()=>{await close();throw new Error('synthetic-transient-close-failure');};
  }
  return h;
 };
 try{
  if(fault!=='ancestor-abort'){
   await assert.rejects(m.check(),{message:'MIGRATION_CLOSE_FAILED'});
   assert.equal(m.status().barrierEvidence,'invalid');
   await assert.rejects(m.check(),{message:'MIGRATION_MAINTENANCE_INVALID'});
  }
  const abort=m.abort();await assert.rejects(abort,{message:'MIGRATION_CLOSE_FAILED'});
  assert.equal(injected,true);assert.equal(m.status().state,'close-unconfirmed');assert.equal(m.status().closeConfirmed,false);
  assert.equal(m.status().recoveryRequired,true);assert.equal(m.status().canApply,false);
  const attempts=opens;assert.equal(m.abort(),abort);await assert.rejects(m.abort(),{message:'MIGRATION_CLOSE_FAILED'});assert.equal(opens,attempts);
  assert.deepEqual(await inventory(f.root),before);
 }finally{fs.open=open;await m.abort().catch(()=>{});}
 const other=await fixture(t),independent=await beginLegacyMaintenance(other.root,{experimental:true});
 await independent.abort();assert.equal(independent.status().closeConfirmed,true);assert.equal(independent.status().state,'retained');
});
// Select the owned fixture by identity, not a global pathname suffix: this
// permits one operation to fail while another operation is active concurrently.
async function temporaryCloseFault(target,matchFlags=()=>true,beforeReject=async()=>{}){
 const identity=await fs.stat(target),open=fs.open,records=[];let armed=false,injected=false,creates=0;
 fs.open=async function(path,flags,...args){
  const h=await open.call(this,path,flags,...args),info=await h.stat(),close=h.close.bind(h);
  const record={closed:false,attempts:0};records.push(record);if(flags&C.O_CREAT)creates++;
  const fault=armed&&!injected&&info.dev===identity.dev&&info.ino===identity.ino&&matchFlags(flags);
  if(fault)injected=true;
  h.close=async()=>{
   record.attempts++;await close();record.closed=true;
   if(fault){await beforeReject();throw new Error('synthetic-targeted-close-failure');}
  };
  return h;
 };
 return {arm:()=>{armed=true;},restore:()=>{fs.open=open;},records,injected:()=>injected,creates:()=>creates};
}
for(const relative of ['data','logs/diagnostics/native-experiment-preparation.json'])test(`cleanup coverage: initialization failure at ${relative} closes all handles without control writes`,async t=>{
 const f=await fixture(t),before=await inventory(f.root),fault=await temporaryCloseFault(join(f.root,relative));fault.arm();
 try{
  await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}),{message:'MIGRATION_CLOSE_FAILED'});
  assert.equal(fault.injected(),true);assert.equal(fault.creates(),0);assert.ok(fault.records.every(x=>x.closed&&x.attempts===1));
  assert.deepEqual(await inventory(f.root),before);
 }finally{fault.restore();}
});
for(const kind of ['stat-directory','intermediate-directory'])test(`cleanup coverage: ${kind} failure remains unconfirmed after abort`,async t=>{
 const f=await fixture(t),relative=kind==='stat-directory'?'data':'logs';
 const fault=await temporaryCloseFault(join(f.root,relative),flags=>kind==='stat-directory'?!(flags&C.O_DIRECTORY):Boolean(flags&C.O_DIRECTORY));let m;
 try{
  m=await beginLegacyMaintenance(f.root,{experimental:true});const before=await inventory(f.root);fault.arm();
  await assert.rejects(m.check(),{message:'MIGRATION_CLOSE_FAILED'});assert.equal(fault.injected(),true);assert.equal(m.status().barrierEvidence,'invalid');
  await assert.rejects(m.abort(),{message:'MIGRATION_CLOSE_FAILED'});assert.equal(m.status().closeConfirmed,false);assert.equal(m.status().state,'close-unconfirmed');
  assert.ok(fault.records.every(x=>x.closed&&x.attempts===1));assert.deepEqual(await inventory(f.root),before);
 }finally{if(m)await m.abort().catch(()=>{});fault.restore();}
});
test('cleanup coverage: simultaneous independent operations do not share failure state',async t=>{
 const a=await fixture(t),b=await fixture(t);let enter,release;
 const entered=new Promise(resolve=>{enter=resolve;}),gate=new Promise(resolve=>{release=resolve;});
 const fault=await temporaryCloseFault(join(a.root,'data'),flags=>!(flags&C.O_DIRECTORY),async()=>{enter();await gate;});
 let ma,mb,pending;
 try{
  ma=await beginLegacyMaintenance(a.root,{experimental:true});mb=await beginLegacyMaintenance(b.root,{experimental:true});
  const beforeA=await inventory(a.root),beforeB=await inventory(b.root);fault.arm();
  pending=ma.check().then(()=>null,error=>error);await entered;
  assert.equal(ma.status().barrierEvidence,'checking');assert.equal(fault.injected(),true);
  await mb.check();assert.equal(mb.status().barrierEvidence,'verified');
  release();assert.equal((await pending)?.message,'MIGRATION_CLOSE_FAILED');
  await assert.rejects(ma.abort(),{message:'MIGRATION_CLOSE_FAILED'});assert.equal(ma.status().state,'close-unconfirmed');assert.equal(ma.status().closeConfirmed,false);
  await mb.abort();assert.equal(mb.status().state,'retained');assert.equal(mb.status().closeConfirmed,true);
  assert.equal(mb.status().closeConfirmed,true);assert.ok(fault.records.every(x=>x.closed&&x.attempts===1));
  assert.deepEqual(await inventory(a.root),beforeA);assert.deepEqual(await inventory(b.root),beforeB);
 }finally{release();await pending;if(ma)await ma.abort().catch(()=>{});if(mb)await mb.abort().catch(()=>{});fault.restore();}
});
test('exclusive creation preserves a foreign file, directory or link installed immediately before open',async t=>{
 for(const kind of ['file','directory','link']){
  const f=await fixture(t),open=fs.open,lock=join(f.root,'data/.p2-manager-lock');let injected=false;
  await f.put('outside-sentinel','UNCHANGED');
  fs.open=async function(path,flags,...args){
   if(!injected&&String(path).endsWith('/.p2-manager-lock')&&(flags&C.O_CREAT)){
    injected=true;
    if(kind==='file')await fs.writeFile(lock,'FOREIGN');
    if(kind==='directory'){await fs.mkdir(lock);await fs.writeFile(join(lock,'foreign'),'FOREIGN');}
    if(kind==='link')await fs.symlink(join(f.root,'outside-sentinel'),lock);
   }
   return open.call(this,path,flags,...args);
  };
  try{
   await assert.rejects(beginLegacyMaintenance(f.root,{experimental:true}));assert.equal(injected,true);
   if(kind==='file')assert.equal(await fs.readFile(lock,'utf8'),'FOREIGN');
   if(kind==='directory')assert.deepEqual(await fs.readdir(lock),['foreign']);
   if(kind==='link')assert.ok((await fs.lstat(lock)).isSymbolicLink());
   assert.equal(await fs.readFile(join(f.root,'outside-sentinel'),'utf8'),'UNCHANGED');
   await assert.rejects(fs.stat(join(f.root,'logs/diagnostics/p2-install-active.json')),{code:'ENOENT'});
  }finally{fs.open=open;}
 }
});
