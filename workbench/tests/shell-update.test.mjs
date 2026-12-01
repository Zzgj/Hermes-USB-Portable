import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,readdir,rename} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {decodeBundle,allowedShellPath,compareVersions,BOOTSTRAP_PATHS} from '../../scripts/shell-update-policy.mjs';
import {applyShellBundle,recoverShellUpdate,acquireShellSession,acquireLegacyStartup,recoverShellLocks,shellUpdateStatus,recordShellControlReady,confirmShellUpdate} from '../../scripts/shell-update-core.mjs';
import {rebootProven} from '../../scripts/shell-update-host.mjs';
import {selectRelease,fetchReleaseBytes} from '../../scripts/shell-update-network.mjs';
import {startShellEntry} from '../../scripts/shell-update-start.mjs';
import {launch} from '../scripts/launch-managed.mjs';
import {EventEmitter} from 'node:events';
const hash=data=>createHash('sha256').update(data).digest('hex');
const baseline='28044757aabd34010bd9f5f3e3f82b0906b46241';
const release=version=>({schema:1,product:'Hermes-USB-Portable',version,channel:'test',distribution:{kind:'github-releases',repository:'Zzgj/Hermes-USB-Portable'},hermesCommit:baseline,shellProtocol:1,updateCapability:'shell-v1',release_ready:false});
function bundle(){
 const files=[['manifests/portable-release.json',JSON.stringify(release('bete0.0.3'))],['workbench/dist/index.html','<div id="root"></div><script type="module" src="/assets/main.js"></script>'],['workbench/dist/assets/main.js','// synthetic replacement']];
 return {schema:1,kind:'hermes-shell-update',protocol:1,version:'bete0.0.3',hermesCommit:baseline,projectCommit:'a'.repeat(40),channel:'test',release_ready:false,notes:'synthetic',files:files.map(([path,text])=>{const data=Buffer.from(text);return {path,size:data.length,sha256:hash(data),content:data.toString('base64')};})};
}
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'shell-update-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const put=async(p,text)=>{await mkdir(dirname(join(root,p)),{recursive:true});await writeFile(join(root,p),text);};
 const old=Buffer.from(JSON.stringify(release('bete0.0.2')));
 await put('manifests/portable-release.json',old);await put('workbench/dist/index.html','old html');await put('data/sentinel','PRIVATE_SYNTHETIC_DO_NOT_TOUCH');
 const bootstrap=[];for(const path of BOOTSTRAP_PATHS){const bytes=Buffer.from('synthetic-bootstrap '+path);await put(path,bytes);bootstrap.push({path,sha256:hash(bytes)});}await put('updates/shell-bootstrap.json',JSON.stringify({schema:1,files:bootstrap}));
 const legacyPath='workbench/scripts/legacy-hermes-entry.mjs',guardPath='workbench/scripts/portable-entry-guard.json';
 await put(legacyPath,'// synthetic legacy entry');
 const guarded=['launch.bat','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1',legacyPath],guardFiles=[];
 for(const path of guarded)guardFiles.push({path,sha256:hash(await readFile(join(root,path)))});
 const guard=JSON.stringify({schema:1,files:guardFiles});await put(guardPath,guard);
 await put('updates/shell-installed.json',JSON.stringify({schema:1,version:'bete0.0.2',projectCommit:'b'.repeat(40),files:[{path:'manifests/portable-release.json',sha256:hash(old)},{path:'workbench/dist/index.html',sha256:hash('old html')},{path:legacyPath,sha256:hash('// synthetic legacy entry')},{path:guardPath,sha256:hash(guard)}]}));
 const value=bundle();const bytes=Buffer.from(JSON.stringify(value));
 const deps={inspectKernel:async()=>baseline};
 return {root,put,value,bytes,deps};
}
test('shell path/version/bundle boundaries exclude user data and immutable updater',()=>{
 assert.equal(compareVersions('bete0.0.10','bete0.0.2'),1);
 for(const p of ['data/.env','scripts/shell-update-core.mjs','updates/shell-installed.json','workbench/dist/../x.js','workbench/dist/CON.js','C:/x','workbench/dist/a:stream.js'])assert.equal(allowedShellPath(p),false,p);
 const good=bundle();assert.equal(decodeBundle(Buffer.from(JSON.stringify(good))).version,'bete0.0.3');
 for(const mutate of [b=>b.files.push(b.files[0]),b=>b.files[0].path='data/config.yaml',b=>b.files[0].content='bad',b=>b.hermesCommit='0'.repeat(40),b=>b.files[1].path='workbench/dist/INDEX.html']){
  const value=structuredClone(good);mutate(value);assert.throws(()=>decodeBundle(Buffer.from(JSON.stringify(value))));
 }
});
test('bundle accepts the relative asset base emitted by the real Vite configuration',()=>{
 for(const prefix of ['./assets/','assets/','/assets/']){
  const value=bundle(),index=value.files.find(f=>f.path==='workbench/dist/index.html');
  const data=Buffer.from('<script type="module" src="'+prefix+'main.js"></script>');
  Object.assign(index,{size:data.length,sha256:hash(data),content:data.toString('base64')});
  assert.equal(decodeBundle(Buffer.from(JSON.stringify(value))).version,'bete0.0.3');
 }
});
test('actual update transaction preserves data, records identity and supports explicit rollback',async t=>{
 const f=await fixture(t);const result=await applyShellBundle(f.root,f.bytes,f.deps);
 assert.equal(result.status,'installed-pending-start');assert.equal(JSON.parse(await readFile(join(f.root,'manifests/portable-release.json'))).version,'bete0.0.3');
 assert.equal(await readFile(join(f.root,'data/sentinel'),'utf8'),'PRIVATE_SYNTHETIC_DO_NOT_TOUCH');
 await recoverShellUpdate(f.root,{rollback:true});
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old html');
 assert.equal(JSON.parse(await readFile(join(f.root,'manifests/portable-release.json'))).version,'bete0.0.2');
 assert.equal(await readFile(join(f.root,'data/sentinel'),'utf8'),'PRIVATE_SYNTHETIC_DO_NOT_TOUCH');
});
test('incoming guard for another immutable bootstrap refuses before payload or recovery writes',async t=>{
 const f=await fixture(t),path='workbench/scripts/portable-entry-guard.json';
 const guard=JSON.parse(await readFile(join(f.root,path)));guard.files.find(entry=>entry.path==='launch.bat').sha256='0'.repeat(64);
 const data=Buffer.from(JSON.stringify(guard));f.value.files.push({path,size:data.length,sha256:hash(data),content:data.toString('base64')});
 await assert.rejects(applyShellBundle(f.root,Buffer.from(JSON.stringify(f.value)),f.deps),/SHELL_INCOMPATIBLE/);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old html');
 assert.deepEqual((await readdir(join(f.root,'updates'))).sort(),['shell-bootstrap.json','shell-installed.json']);
 await assert.rejects(readFile(join(f.root,'logs/diagnostics/p2-install-active.json')),{code:'ENOENT'});
});
test('replacing a guarded entry without its matching guard refuses before writing',async t=>{
 const f=await fixture(t),path='workbench/scripts/legacy-hermes-entry.mjs',data=Buffer.from('// different entry');
 f.value.files.push({path,size:data.length,sha256:hash(data),content:data.toString('base64')});
 await assert.rejects(applyShellBundle(f.root,Buffer.from(JSON.stringify(f.value)),f.deps),/SHELL_INCOMPATIBLE/);
 assert.equal(await readFile(join(f.root,path),'utf8'),'// synthetic legacy entry');
});
test('interrupted replacement leaves recovery marker and recover restores only known bytes',async t=>{
 const f=await fixture(t);
 await assert.rejects(applyShellBundle(f.root,f.bytes,{...f.deps,afterWrite:async()=>{throw new Error('synthetic-write-failure');}}),/SHELL_RECOVERY_REQUIRED/);
 assert.ok(await readFile(join(f.root,'logs/diagnostics/p2-install-active.json')));
 await recoverShellUpdate(f.root);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old html');
});
test('local edits and wrong kernel refuse before replacement',async t=>{
 const f=await fixture(t);
 await assert.rejects(applyShellBundle(f.root,f.bytes,{inspectKernel:async()=>'b'.repeat(40)}),/SHELL_INCOMPATIBLE/);
 await f.put('workbench/dist/index.html','local-edit');
 await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/SHELL_LOCAL_CHANGES/);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'local-edit');
});
test('active instance lock refuses without stealing the lock',async t=>{
 const f=await fixture(t);await mkdir(join(f.root,'data/.p2-manager-lock'));
 await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/INSTANCE_LOCKED/);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old html');
});
test('recovery refuses a changed target instead of overwriting user edits',async t=>{
 const f=await fixture(t);await applyShellBundle(f.root,f.bytes,f.deps);await f.put('workbench/dist/index.html','user-edit');
 await assert.rejects(recoverShellUpdate(f.root,{rollback:true}),/SHELL_RECOVERY_CHANGED/);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'user-edit');
});
test('control-session lock is exclusive and releases idempotently',async t=>{
 const f=await fixture(t),lock=await acquireShellSession(f.root);
 try{
  await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/INSTANCE_LOCKED/);
  assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old html');
 }finally{await Promise.all([lock.release(),lock.release()]);}
 const next=await acquireShellSession(f.root);await next.release();
});
test('incomplete installed inventory is refused before changing shell bytes',async t=>{
 const f=await fixture(t),path=join(f.root,'updates/shell-installed.json'),original=JSON.parse(await readFile(path));
 for(const change of [{files:original.files.slice(1)},{projectCommit:'unknown'}]){
  await writeFile(path,JSON.stringify({...original,...change}));
  await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/SHELL_STATE_INVALID/);
  assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old html');
 }
});
for(const mutation of ['missing-entry','wrong-state-hash','empty-journal','missing-old-file'])test('incomplete recovery journal refuses before mutation: '+mutation,async t=>{
 const f=await fixture(t);
 if(mutation==='missing-old-file'){
  await f.put('workbench/dist/assets/retained.js','retained');
  const statePath=join(f.root,'updates/shell-installed.json'),old=JSON.parse(await readFile(statePath));
  old.files.push({path:'workbench/dist/assets/retained.js',sha256:hash('retained')});await writeFile(statePath,JSON.stringify(old));
 }
 await applyShellBundle(f.root,f.bytes,f.deps);
 const receipt=JSON.parse(await readFile(join(f.root,'updates/shell-last.json'))),path=join(f.root,'updates','shell-'+receipt.transaction,'journal.json');
 const journal=JSON.parse(await readFile(path)),state=JSON.parse(Buffer.from(journal.newState,'base64'));
 if(mutation==='missing-entry')journal.entries=journal.entries.filter(e=>e.path!=='workbench/dist/assets/main.js');
 if(mutation==='empty-journal')journal.entries=[];
 if(mutation==='wrong-state-hash'){state.files.find(f=>f.path==='workbench/dist/index.html').sha256='0'.repeat(64);journal.newState=Buffer.from(JSON.stringify(state)).toString('base64');}
 if(mutation==='missing-old-file'){state.files=state.files.filter(f=>f.path!=='workbench/dist/assets/retained.js');journal.newState=Buffer.from(JSON.stringify(state)).toString('base64');}
 const changed=Buffer.from(JSON.stringify(journal));await writeFile(path,changed);
 // Bind the modified journal so this exercises structural validation, not just
 // the earlier journal checksum gate. This is deliberately corrupted fixture data.
 await writeFile(join(f.root,'updates/shell-last.json'),JSON.stringify({...receipt,journalSha256:hash(changed)}));
 const before=await readFile(join(f.root,'manifests/portable-release.json'));
 await assert.rejects(recoverShellUpdate(f.root,{rollback:true}),/SHELL_STATE_INVALID/);
 assert.deepEqual(await readFile(join(f.root,'manifests/portable-release.json')),before);
 await assert.rejects(readFile(join(f.root,'logs/diagnostics/p2-install-active.json')),{code:'ENOENT'});
});
test('immutable startup holds the session lock before loading replaceable code',async t=>{
 const f=await fixture(t);let loaded=0,lease;
 const result=await startShellEntry('workbench',['--root',f.root,'--experimental'],{load:async mode=>{
  loaded++;assert.equal(mode,'workbench');
  await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/INSTANCE_LOCKED/);
  return {launch:async(args,options)=>{lease=options.startupLease;lease.claimed=true;return 'synthetic-started';}};
 }});
 try{assert.equal(result,'synthetic-started');assert.equal(loaded,1);await assert.rejects(acquireShellSession(f.root),/INSTANCE_LOCKED/);}
 finally{await lease.release();}
 const next=await acquireShellSession(f.root);await next.release();
});
test('startup import failure releases only its own unclaimed lock',async t=>{
 const f=await fixture(t);
 await assert.rejects(startShellEntry('workbench',['--root',f.root],{load:async()=>{throw new Error('synthetic-import-failed');}}),/synthetic-import-failed/);
 const next=await acquireShellSession(f.root);await next.release();
});
test('PowerShell Web caller routes through immutable admission before legacy fallback (source contract)',async()=>{
 const source=await readFile(new URL('../../scripts/start-web-workbench.ps1',import.meta.url),'utf8');
 const admission=source.indexOf('& $node $bootstrap --legacy --root $Root -- dashboard');
 const guard=source.indexOf("throw 'SHELL_BOOTSTRAP_REQUIRED'");
 const fallback=source.indexOf('& $node $coordinator --root $Root -- dashboard');
 assert.ok(admission>=0&&guard>admission&&fallback>guard);
 assert.match(source.slice(admission,guard),/exit \$LASTEXITCODE/);
 assert.match(source,/\$release\.PSObject\.Properties\.Name -contains 'shellProtocol'/);
 // Source ordering is not native PowerShell execution evidence.
});
test('startup recovery and inventory guards run before the loader',async t=>{
 for(const fault of ['marker','bootstrap','payload']){
  const f=await fixture(t);let loaded=0;
  if(fault==='marker')await f.put('logs/diagnostics/p2-install-active.json','synthetic-active');
  if(fault==='bootstrap')await f.put('scripts/shell-update-start.mjs','changed');
  if(fault==='payload')await f.put('workbench/dist/index.html','changed');
  await assert.rejects(startShellEntry('workbench',['--root',f.root],{load:async()=>{loaded++;throw new Error('must-not-load');}}),/SHELL_RECOVERY_REQUIRED|SHELL_BOOTSTRAP_REQUIRED|SHELL_LOCAL_CHANGES/);
  assert.equal(loaded,0);const next=await acquireShellSession(f.root);await next.release();
 }
});
test('legacy startup shares the instance lock while permitting a control session',async t=>{
 const f=await fixture(t),session=await acquireShellSession(f.root);let lease;
 try{
  await startShellEntry('legacy',['--root',f.root,'--'],{load:async()=>{
   assert.ok(await readFile(join(f.root,'data/.p2-manager-lock/owner.json')));
   return {launchLegacy:async(args,options)=>{lease=options.startupLease;lease.claimed=true;return 0;}};
  }});
 }finally{await session.release();}
 try{await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/INSTANCE_LOCKED/);}
 finally{await lease.release();}
 await applyShellBundle(f.root,f.bytes,f.deps);
});
test('recovery does not report restoration when an untouched retained file changed',async t=>{
 const f=await fixture(t),statePath=join(f.root,'updates/shell-installed.json');
 await f.put('workbench/dist/assets/retained.js','old retained');
 const state=JSON.parse(await readFile(statePath));state.files.push({path:'workbench/dist/assets/retained.js',sha256:hash('old retained')});
 await writeFile(statePath,JSON.stringify(state));
 await applyShellBundle(f.root,f.bytes,f.deps);await f.put('workbench/dist/assets/retained.js','local-edit');
 await assert.rejects(recoverShellUpdate(f.root,{rollback:true}),/SHELL_RECOVERY_CHANGED/);
 assert.equal(JSON.parse(await readFile(join(f.root,'manifests/portable-release.json'))).version,'bete0.0.3');
 assert.equal(await readFile(join(f.root,'workbench/dist/assets/retained.js'),'utf8'),'local-edit');
});
test('pending update requires actual control admission and explicit confirmation before another update',async t=>{
 const f=await fixture(t);assert.equal((await shellUpdateStatus(f.root)).status,'baseline');
 await applyShellBundle(f.root,f.bytes,f.deps);const waiting=await shellUpdateStatus(f.root);
 assert.equal(waiting.status,'awaiting-start');
 await assert.rejects(confirmShellUpdate(f.root,waiting),/SHELL_START_NOT_CONFIRMED/);
 await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/SHELL_START_NOT_CONFIRMED/);
 const session=await acquireShellSession(f.root);let ready;
 try{
  ready=await recordShellControlReady(f.root,session);assert.equal(ready.status,'control-ready');
  await assert.rejects(confirmShellUpdate(f.root,ready),/INSTANCE_LOCKED/);
 }finally{await session.release();}
 await assert.rejects(confirmShellUpdate(f.root,{...ready,transaction:'changed'}),/SHELL_RELEASE_CHANGED/);
 assert.equal((await confirmShellUpdate(f.root,ready)).status,'confirmed');
 assert.equal((await shellUpdateStatus(f.root)).status,'confirmed');
 const newer=structuredClone(f.value);newer.version='bete0.0.4';
 const versionFile=newer.files.find(f=>f.path==='manifests/portable-release.json'),data=Buffer.from(JSON.stringify(release(newer.version)));
 Object.assign(versionFile,{size:data.length,sha256:hash(data),content:data.toString('base64')});
 await applyShellBundle(f.root,Buffer.from(JSON.stringify(newer)),f.deps);
 await recoverShellUpdate(f.root,{rollback:true});
 assert.equal((await shellUpdateStatus(f.root)).status,'restored');
 assert.equal((await shellUpdateStatus(f.root)).version,'bete0.0.3');
});
test('legacy instance lease cannot claim workbench readiness',async t=>{
 const f=await fixture(t);await applyShellBundle(f.root,f.bytes,f.deps);const lease=await acquireLegacyStartup(f.root);
 try{await assert.rejects(recordShellControlReady(f.root,lease),/SHELL_STARTUP_GUARD_REQUIRED/);}
 finally{await lease.release();}
 assert.equal((await shellUpdateStatus(f.root)).status,'awaiting-start');
});
const oldHost={schema:1,hostId:'c'.repeat(64),uptimeSeconds:3600};
const newHost={...oldHost,uptimeSeconds:120};
test('reboot proof requires same host and conservative uptime regression, never PID or wall clock',()=>{
 assert.equal(rebootProven(oldHost,newHost),true);
 for(const host of [null,{...newHost,hostId:'d'.repeat(64)},{...newHost,uptimeSeconds:4000},{...newHost,uptimeSeconds:3550}])assert.equal(rebootProven(oldHost,host),false);
});
test('explicit reboot recovery preserves both old lock records and permits the normal recovery path',async t=>{
 const f=await fixture(t);await acquireShellSession(f.root,{inspectHost:async()=>oldHost});await acquireLegacyStartup(f.root,{inspectHost:async()=>oldHost});
 const result=await recoverShellLocks(f.root,{inspectHost:async()=>newHost});assert.equal(result.count,2);
 for(const directory of ['.cache','data']){
  const retired=(await readdir(join(f.root,directory))).filter(p=>p.includes('.retired-'));assert.equal(retired.length,1);
  assert.equal(JSON.parse(await readFile(join(f.root,directory,retired[0],'owner.json'))).host.uptimeSeconds,3600);
 }
 await applyShellBundle(f.root,f.bytes,f.deps);await recoverShellUpdate(f.root,{rollback:true});
 assert.equal(await readFile(join(f.root,'data/sentinel'),'utf8'),'PRIVATE_SYNTHETIC_DO_NOT_TOUCH');
});
test('an unknown second lock prevents reclaiming even a provably old first lock',async t=>{
 const f=await fixture(t),session=await acquireShellSession(f.root,{inspectHost:async()=>oldHost});
 await mkdir(join(f.root,'data/.p2-manager-lock'));
 try{await assert.rejects(recoverShellLocks(f.root,{inspectHost:async()=>newHost}),/SHELL_REBOOT_UNCONFIRMED/);await session.assertOwned();}
 finally{await session.release();}
});
test('recovery rechecks identity and never retires a newly acquired lock',async t=>{
 const f=await fixture(t),old=await acquireShellSession(f.root,{inspectHost:async()=>oldHost});let calls=0,next;
 try{
  await assert.rejects(recoverShellLocks(f.root,{inspectHost:async()=>{
   calls++;if(calls===2){await old.release();next=await acquireShellSession(f.root,{inspectHost:async()=>newHost});}
   return newHost;
  }}),/SHELL_LOCK_CHANGED/);
  await next.assertOwned();assert.equal((await readdir(join(f.root,'.cache'))).some(p=>p.includes('.retired-')),false);
 }finally{await next?.release();}
});
test('two reclaimers at final rename cannot retire the newly acquired lock',{timeout:5000},async t=>{
 const f=await fixture(t);await acquireShellSession(f.root,{inspectHost:async()=>oldHost});
 const original=await readFile(join(f.root,'.cache/shell-control-lock/owner.json'));
 const gate=()=>{let release,enter;return {wait:new Promise(r=>{release=r;}),entered:new Promise(r=>{enter=r;}),release:()=>release(),enter:()=>enter()};};
 const a=gate(),b=gate(),pending=[];let next;
 const run=g=>{const p=recoverShellLocks(f.root,{inspectHost:async()=>newHost,renameLock:async(...args)=>{g.enter();await g.wait;return rename(...args);}});p.catch(()=>{});pending.push(p);return p;};
 const reach=(g,p)=>Promise.race([g.entered,p.then(()=>{throw new Error('rename barrier not reached');})]);
 try{
  const first=run(a);await reach(a,first);const second=run(b);await reach(b,second);
  a.release();await first;next=await acquireShellSession(f.root,{inspectHost:async()=>newHost});
  b.release();await assert.rejects(second,error=>['ENOTEMPTY','EEXIST','EPERM','EACCES'].includes(error.code));
  await next.assertOwned();
  const retired=(await readdir(join(f.root,'.cache'))).filter(p=>p.includes('.retired-'));
  assert.equal(retired.length,1);assert.deepEqual(await readFile(join(f.root,'.cache',retired[0],'owner.json')),original);
 }finally{a.release();b.release();await Promise.allSettled(pending);await next?.release();}
});

// Real bootstrap -> real launch caller; OS/preflight, listener and browser are
// synthetic. This verifies lifecycle ordering, not a real HTTP/Windows launch.
function launchDependencies(f,close){
 const input=new EventEmitter();input.close=()=>input.emit('close');
 return {portableOptions:async()=>({source:join(f.root,'src/hermes-agent'),home:join(f.root,'data'),environment:{}}),
  inspect:()=>({tracked_changes:false,commit:baseline,status:'compatible'}),nativeFactory:async()=>undefined,
  controlFactory:async()=>({origin:'http://127.0.0.1:1',token:'synthetic-only',close}),inputFactory:()=>input,browser:async()=>{}};
}
for(const closeFails of [false,true])test('real launch readiness failure closes before lease release; closeFails='+closeFails,async t=>{
 const f=await fixture(t);await applyShellBundle(f.root,f.bytes,f.deps);let lease,closes=0,registrations=0;
 const dependencies=launchDependencies(f,async()=>{closes++;if(closeFails)throw new Error('synthetic-close-failed');});
 try{
  await assert.rejects(startShellEntry('workbench',['--root',f.root,'--experimental'],{load:async()=>({launch:(args,{startupLease})=>{
   lease=startupLease;lease.recordControlReady=async()=>{registrations++;throw new Error('synthetic-readiness-failed');};
   return launch(args,{startupLease,...dependencies});
  }})}),closeFails?/synthetic-close-failed/:/synthetic-readiness-failed/);
  assert.equal(closes,1);assert.equal(registrations,1);assert.equal(lease.claimed,true);
  assert.equal((await shellUpdateStatus(f.root)).status,'awaiting-start');
  if(closeFails){
   await assert.rejects(acquireShellSession(f.root),/INSTANCE_LOCKED/);
   await assert.rejects(confirmShellUpdate(f.root,await shellUpdateStatus(f.root)),/INSTANCE_LOCKED/);
   await assert.rejects(applyShellBundle(f.root,f.bytes,f.deps),/INSTANCE_LOCKED/);
  }else{const next=await acquireShellSession(f.root);await next.release();}
 }finally{await lease?.release();} // No process/listener was created by this fixture.
});
test('real launch keeps admission locked while readiness-failure cleanup is pending',async t=>{
 const f=await fixture(t);await applyShellBundle(f.root,f.bytes,f.deps);
 let entered,finishClose,lease,closes=0,timer;
 const closing=new Promise(resolve=>{entered=resolve;}),held=new Promise(resolve=>{finishClose=resolve;});
 const dependencies=launchDependencies(f,async()=>{closes++;entered();await held;});
 const pending=startShellEntry('workbench',['--root',f.root,'--experimental'],{load:async()=>({launch:(args,{startupLease})=>{
  lease=startupLease;lease.recordControlReady=async()=>{throw new Error('synthetic-readiness-failed');};
  return launch(args,{startupLease,...dependencies});
 }})});
 const rejected=assert.rejects(pending,/synthetic-readiness-failed/);
 void rejected.catch(()=>{}); // Observe early failure while waiting for the close barrier; rethrow on await below.
 try{
  await Promise.race([closing,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('CLOSE_BARRIER_TIMEOUT')),3000);})]);
  clearTimeout(timer);assert.equal(closes,1);assert.equal(lease.claimed,true);
  await assert.rejects(acquireShellSession(f.root),/INSTANCE_LOCKED/);
  assert.equal((await shellUpdateStatus(f.root)).status,'awaiting-start');
  finishClose();await rejected;
  const next=await acquireShellSession(f.root);await next.release();
 }finally{
  clearTimeout(timer);finishClose();await rejected;await lease?.release();
 }
});
test('real launch registers control-ready and normal shutdown permits explicit confirmation',async t=>{
 const f=await fixture(t);await applyShellBundle(f.root,f.bytes,f.deps);let closes=0,controller;
 try{
  controller=await startShellEntry('workbench',['--root',f.root,'--experimental'],{load:async()=>({launch:(args,options)=>launch(args,{...options,...launchDependencies(f,async()=>{closes++;})})})});
  const ready=await shellUpdateStatus(f.root);assert.equal(ready.status,'control-ready');
  await assert.rejects(confirmShellUpdate(f.root,ready),/INSTANCE_LOCKED/);
  await controller.shutdown();assert.equal(closes,1);
  assert.equal((await confirmShellUpdate(f.root,ready)).status,'confirmed');
 }finally{await controller?.shutdown();}
});
function githubRelease(version='bete0.0.3'){
 return {id:1,tag_name:version,target_commitish:'a'.repeat(40),draft:false,prerelease:true,immutable:true,assets:[{id:2,name:`hermes-shell-${version}.json`,state:'uploaded',size:123,digest:'sha256:'+'b'.repeat(64)}]};
}
test('release selection requires immutable exact-version assets with GitHub digest',()=>{
 const good=githubRelease();assert.equal(selectRelease([good],'bete0.0.2').version,'bete0.0.3');
 for(const change of [{immutable:false},{draft:true},{prerelease:false},{target_commitish:'dev/lead'}])assert.equal(selectRelease([{...good,...change}],'bete0.0.2'),null);
 assert.equal(selectRelease([good],'bete0.0.3'),null);
 const bad=githubRelease();delete bad.assets[0].digest;assert.equal(selectRelease([bad],'bete0.0.2'),null);
});
test('network reader rejects redirected private hosts and oversized bytes',async()=>{
 let calls=0;await assert.rejects(fetchReleaseBytes('https://api.github.com/repos/Zzgj/Hermes-USB-Portable/releases',32,{fetcher:async()=>{calls++;return new Response(null,{status:302,headers:{Location:'http://127.0.0.1/private'}});}}),/SHELL_DOWNLOAD_REFUSED/);assert.equal(calls,1);
 await assert.rejects(fetchReleaseBytes('https://api.github.com/repos/Zzgj/Hermes-USB-Portable/releases',2,{fetcher:async()=>new Response('123')}),/SHELL_DOWNLOAD_TOO_LARGE/);
});
