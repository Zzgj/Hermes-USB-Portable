// Actual service/network/staging/apply callers; synthetic HTTPS responses and
// kernel identity only. No GitHub, vendor command, model or installed instance.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,readdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createShellUpdateService,loadStagedUpdate,loadOfflineUpdate} from '../../scripts/shell-update-service.mjs';
import {applyShellBundle,acquireShellSession,recordShellControlReady,shellUpdateStatus} from '../../scripts/shell-update-core.mjs';
import {runShellUpdateCommand,shellUpdateFailureMessage} from '../../scripts/shell-update-cli.mjs';
import {BASELINE,BOOTSTRAP_PATHS,hash} from '../../scripts/shell-update-policy.mjs';
import {API} from '../../scripts/shell-update-network.mjs';
const release=version=>({schema:1,product:'Hermes-USB-Portable',version,channel:'test',distribution:{kind:'github-releases',repository:'Zzgj/Hermes-USB-Portable'},hermesCommit:BASELINE,shellProtocol:1,updateCapability:'shell-v1',release_ready:false});
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'shell-service-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const put=async(path,bytes)=>{await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),bytes);};
 const prior=Buffer.from(JSON.stringify(release('bete0.0.2')));
 await put('manifests/portable-release.json',prior);await put('workbench/dist/index.html','old page');await put('data/sentinel','synthetic-private-unchanged');
 const bootstrap=[];for(const path of BOOTSTRAP_PATHS){const bytes=Buffer.from('synthetic-bootstrap '+path);await put(path,bytes);bootstrap.push({path,sha256:hash(bytes)});}await put('updates/shell-bootstrap.json',JSON.stringify({schema:1,files:bootstrap}));
 const legacyPath='workbench/scripts/legacy-hermes-entry.mjs',guardPath='workbench/scripts/portable-entry-guard.json';
 await put(legacyPath,'// synthetic legacy entry');
 const guarded=['launch.bat','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1',legacyPath],guardFiles=[];
 for(const path of guarded)guardFiles.push({path,sha256:hash(await readFile(join(root,path)))});
 const guard=JSON.stringify({schema:1,files:guardFiles});await put(guardPath,guard);
 await put('updates/shell-installed.json',JSON.stringify({schema:1,version:'bete0.0.2',projectCommit:'b'.repeat(40),files:[{path:'manifests/portable-release.json',sha256:hash(prior)},{path:'workbench/dist/index.html',sha256:hash('old page')},{path:legacyPath,sha256:hash('// synthetic legacy entry')},{path:guardPath,sha256:hash(guard)}]}));
 const files=[['manifests/portable-release.json',JSON.stringify(release('bete0.0.3'))],['workbench/dist/index.html','<script type="module" src="/assets/app.js"></script>'],['workbench/dist/assets/app.js','// synthetic']].map(([path,text])=>{const data=Buffer.from(text);return {path,size:data.length,sha256:hash(data),content:data.toString('base64')};});
 const bytes=Buffer.from(JSON.stringify({schema:1,kind:'hermes-shell-update',protocol:1,version:'bete0.0.3',hermesCommit:BASELINE,projectCommit:'a'.repeat(40),channel:'test',release_ready:false,notes:'synthetic',files}));
 const metadata={id:11,tag_name:'bete0.0.3',target_commitish:'a'.repeat(40),draft:false,prerelease:true,immutable:true,assets:[{id:12,name:'hermes-shell-bete0.0.3.json',state:'uploaded',size:bytes.length,digest:'sha256:'+hash(bytes)}]};
 const calls=[];
 const fetcher=async(url,options)=>{
  calls.push({url,options});assert.equal(options.credentials,'omit');assert.equal(options.redirect,'manual');
  if(url===API+'/releases?per_page=100')return Response.json([metadata]);
  if(url===API+'/releases/11')return Response.json(metadata);
  if(url===API+'/git/ref/tags/bete0.0.3')return Response.json({object:{type:'commit',sha:'a'.repeat(40)}});
  if(url===API+'/releases/assets/12')return new Response(bytes);
  assert.fail('Unexpected synthetic publisher request');
 };
 return {root,put,bytes,metadata,calls,fetcher};
}
test('actual check, stage, re-authenticate and apply preserve user data',async t=>{
 const f=await fixture(t),service=await createShellUpdateService(f.root,{fetcher:f.fetcher});t.after(service.close);
 assert.equal(f.calls.length,0,'startup must not send a network request');
 assert.equal((await service.check()).phase,'available');assert.equal((await service.stage()).phase,'staged');
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page','staging must not install');
 const before=f.calls.length,staged=await loadStagedUpdate(f.root,{fetcher:f.fetcher});
 assert.equal(f.calls.length,before+2,'apply preparation re-authenticates release and tag');assert.deepEqual(staged.bytes,f.bytes);
 const result=await applyShellBundle(f.root,staged.bytes,{inspectKernel:async()=>BASELINE});
 assert.equal(result.status,'installed-pending-start');assert.equal(result.version,'bete0.0.3');
 assert.equal(await readFile(join(f.root,'data/sentinel'),'utf8'),'synthetic-private-unchanged');
});
test('changed publisher metadata blocks stage and leaves original shell intact',async t=>{
 const f=await fixture(t),service=await createShellUpdateService(f.root,{fetcher:f.fetcher});t.after(service.close);
 await service.check();f.metadata.assets[0].digest='sha256:'+'0'.repeat(64);
 const result=await service.stage();assert.equal(result.phase,'failed');assert.equal(result.reason,'SHELL_RELEASE_CHANGED');
 assert.equal(f.calls.some(c=>c.url.endsWith('/assets/12')),false);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page');
 await assert.rejects(readFile(join(f.root,'updates/shell-pending.json')),{code:'ENOENT'});
});
test('altered cache and offline re-authentication both refuse application input',async t=>{
 const f=await fixture(t),service=await createShellUpdateService(f.root,{fetcher:f.fetcher});t.after(service.close);
 await service.check();await service.stage();await f.put('updates/shell-cache/'+hash(f.bytes)+'.json','changed');
 await assert.rejects(loadStagedUpdate(f.root,{fetcher:f.fetcher}),/SHELL_HASH_MISMATCH/);
 await assert.rejects(loadStagedUpdate(f.root,{fetcher:async()=>{throw new Error('synthetic-offline');}}));
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page');
});
test('held publisher request is cancelled on close with no receipt or private detail',async t=>{
 const f=await fixture(t);let entered;const barrier=new Promise(resolve=>{entered=resolve;});
 const service=await createShellUpdateService(f.root,{fetcher:async()=>{entered();return new Promise(()=>{});}});
 t.after(service.close);const pending=service.check();await barrier;
 await assert.rejects(service.check(),/SHELL_BUSY/);service.close();
 const result=await pending;assert.equal(result.phase,'failed');assert.equal(result.reason,'SHELL_DOWNLOAD_REFUSED');
 assert.deepEqual((await readdir(join(f.root,'updates'))).sort(),['shell-bootstrap.json','shell-installed.json']);
 await assert.rejects(service.check(),/SHELL_BUSY/);
});

test('offline import pins exact publisher bytes and uses the actual locked apply',async t=>{
 const f=await fixture(t),path=join(f.root,'updates/offline.json');await f.put('updates/offline.json',f.bytes);
 const staged=await loadOfflineUpdate(f.root,path,hash(f.bytes));
 assert.deepEqual(staged.bytes,f.bytes);assert.equal(f.calls.length,0);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page');
 const result=await applyShellBundle(f.root,staged.bytes,{inspectKernel:async()=>BASELINE});
 assert.equal(result.version,'bete0.0.3');
 assert.equal(await readFile(join(f.root,'data/sentinel'),'utf8'),'synthetic-private-unchanged');
 await assert.rejects(loadOfflineUpdate(f.root,path,hash(f.bytes)),/SHELL_INCOMPATIBLE/);
});

test('offline import never trusts a sidecar or changed bytes between helper reads',async t=>{
 const f=await fixture(t),path=join(f.root,'updates/offline.json');await f.put('updates/offline.json',f.bytes);
 await f.put('updates/offline.json.sha256',hash(f.bytes));
 for(const pin of [undefined,'',hash(f.bytes).toUpperCase(),'0'.repeat(64)])await assert.rejects(loadOfflineUpdate(f.root,path,pin),/SHELL_OFFLINE_TRUST_REQUIRED|SHELL_HASH_MISMATCH/);
 await assert.rejects(loadOfflineUpdate(f.root,'offline.json',hash(f.bytes)),/SHELL_OFFLINE_TRUST_REQUIRED/);
 await loadOfflineUpdate(f.root,path,hash(f.bytes));await f.put('updates/offline.json',Buffer.concat([f.bytes,Buffer.from(' ')]));
 await assert.rejects(loadOfflineUpdate(f.root,path,hash(f.bytes)),/SHELL_HASH_MISMATCH/);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page');
});

test('actual CLI confirmation re-reads the offline file before any apply',async t=>{
 const f=await fixture(t),path=join(f.root,'updates/offline.json');await f.put('updates/offline.json',f.bytes);
 let index=0,applied=0,closed=0;const answers=['4',path,hash(f.bytes),'bete0.0.3'];
 const prompt={question:async()=>{const answer=answers[index++];if(index===4)await f.put('updates/offline.json',Buffer.concat([f.bytes,Buffer.from(' ')]));return answer;},close:()=>{closed++;}};
 await assert.rejects(runShellUpdateCommand(f.root,prompt,{log:()=>{},operations:{loadOfflineUpdate,applyShellBundle:async()=>{applied++;}}}),/SHELL_HASH_MISMATCH/);
 assert.equal(applied,0);assert.equal(closed,1);assert.equal(index,4);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page');
});

test('actual CLI installs, then explicitly confirms a started and stopped generation',async t=>{
 const f=await fixture(t),path=join(f.root,'updates/offline.json');await f.put('updates/offline.json',f.bytes);
 const terminal=answers=>({question:async()=>{assert.ok(answers.length);return answers.shift();},close:()=>{assert.equal(answers.length,0);}});
 await runShellUpdateCommand(f.root,terminal(['4',path,hash(f.bytes),'bete0.0.3']),{log:()=>{},operations:{loadOfflineUpdate,applyShellBundle:(root,bytes)=>applyShellBundle(root,bytes,{inspectKernel:async()=>BASELINE})}});
 assert.equal((await shellUpdateStatus(f.root)).status,'awaiting-start');
 const session=await acquireShellSession(f.root);
 try{await recordShellControlReady(f.root,session);}finally{await session.release();}
 await runShellUpdateCommand(f.root,terminal(['6','bete0.0.3']),{log:()=>{}});
 assert.equal((await shellUpdateStatus(f.root)).status,'confirmed');
 assert.equal(await readFile(join(f.root,'data/sentinel'),'utf8'),'synthetic-private-unchanged');
});

test('CLI cancelled reboot confirmation has no recovery side effects',async()=>{
 let called=0,closed=0;const answers=['5','NO'];
 await runShellUpdateCommand('/synthetic-not-used',{question:async()=>answers.shift(),close:()=>{closed++;}},{log:()=>{},operations:{recoverShellLocks:async()=>{called++;}}});
 assert.equal(called,0);assert.equal(closed,1);
});
test('CLI online option uses the actual service and stages without applying',async t=>{
 const f=await fixture(t),answers=['8','bete0.0.3'];let closed=0;
 await runShellUpdateCommand(f.root,{question:async()=>{assert.ok(answers.length);return answers.shift();},close:()=>{closed++;}},{log:()=>{},operations:{createShellUpdateService:root=>createShellUpdateService(root,{fetcher:f.fetcher})}});
 assert.equal(closed,1);assert.equal(answers.length,0);
 assert.equal(await readFile(join(f.root,'workbench/dist/index.html'),'utf8'),'old page');
 assert.deepEqual((await loadStagedUpdate(f.root,{fetcher:f.fetcher})).bytes,f.bytes);
});
test('CLI online option refuses an unconfirmed installation before asking for download',async()=>{
 let questions=0,staged=0,closed=0;
 const service={check:async()=>({phase:'available',currentVersion:'bete0.0.2',latestVersion:'bete0.0.3'}),installation:async()=>({status:'control-ready',version:'bete0.0.2'}),stage:async()=>{staged++;},close:()=>{closed++;}};
 await assert.rejects(runShellUpdateCommand('/synthetic-not-used',{question:async()=>{questions++;return '8';},close:()=>{}},{log:()=>{},operations:{createShellUpdateService:async()=>service}}),/SHELL_START_NOT_CONFIRMED/);
 assert.equal(questions,1);assert.equal(staged,0);assert.equal(closed,1);
});
test('CLI failure projection never exposes raw diagnostics or inherited keys',()=>{
 for(const text of ['PRIVATE_PATH /secret','toString','constructor']){
  const projected=shellUpdateFailureMessage(new Error(text));assert.ok(projected.includes('SHELL_OPERATION_FAILED'));assert.equal(projected.includes(text),false);
 }
 assert.ok(shellUpdateFailureMessage(new Error('SHELL_INCOMPATIBLE')).includes('引导层不兼容'));
});
