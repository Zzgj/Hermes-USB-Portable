import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm,symlink} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createRecovery,inspectRecovery,claimRecovery,claimAssembler,checkpointTarget,verifyTargetCheckpoint,finishRecovery,recoveryBinding} from '../scripts/installer-recovery.mjs';

async function put(path,value){await mkdir(dirname(path),{recursive:true});await writeFile(path,value);}
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'installer-recovery-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const work=join(root,'.hermes-online-test'),target=join(root,'target');
 for(const p of ['runtime/python/python.exe','project/script.mjs','hermes/uv.lock'])await put(join(work,p),'fixed');
 await put(join(work,'runtime-inventory.json'),'inventory');
 for(const p of ['tmp','profile'])await mkdir(join(work,p));
 await put(join(work,'empty-npmrc'),'');
 for(const p of ['.cache/runtimes/windows-x64/python/python.exe','.cache/preparation/project/workbench/package-lock.json','src/hermes-agent/uv.lock'])await put(join(target,p),'fixed');
 await mkdir(join(target,'data'));await put(join(target,'logs/diagnostics/p2-install-active.json'),JSON.stringify({schema:1,kind:'native-experiment-preparation',recovery:'preserve-and-review',release_ready:false}));
 const binding=recoveryBinding({target,manifest:{projectCommit:'a'.repeat(40),baseline:'b'.repeat(40),version:'bete-test'},packageIdentity:'c'.repeat(64)});
 const context=await createRecovery(work,binding,'hermes');
 const options=a=>({target,project:join(work,'project'),source:join(work,'hermes'),runtime:join(work,'runtime'),inventory:join(work,'runtime-inventory.json'),projectCommit:binding.projectCommit,recoveryWork:work,recoveryAttempt:a.number,recoveryBinding:binding,resume:a.number>0,progressFile:join(a.dir,'progress.json')});
 return {root,work,target,binding,context,options};
}
async function failedAttempt(f){
 const a=await claimRecovery(f.context);await claimAssembler(f.options(a));await checkpointTarget(a);
 assert.equal(await finishRecovery(a,{step:'python-dependencies',outerExited:true,innerExited:true}),'resumable');return a;
}

test('confirmed dependency failure reuses fixed files and preserves generated caches',async t=>{
 const f=await fixture(t);const old=await failedAttempt(f);
 await put(join(f.target,'.cache/runtimes/windows-x64/venv/installed.txt'),'partial download');
 await put(join(f.target,'.cache/uv-cache/download'),'cached bytes');
 const verified=await inspectRecovery(f.work,f.binding);const next=await claimRecovery(verified,{resume:true});
 assert.equal(next.number,1);await claimAssembler(f.options(next));
 assert.equal(await readFile(join(f.target,'.cache/uv-cache/download'),'utf8'),'cached bytes');
 assert.equal(JSON.parse(await readFile(join(old.dir,'outcome.json'))).state,'resumable');
 await assert.rejects(claimAssembler(f.options(next)),/INSTALL_RECOVERY_BUSY/);
});

test('a newly claimed attempt consumes old permission even without an outcome',async t=>{
 const f=await fixture(t);await failedAttempt(f);await claimRecovery(f.context,{resume:true});
 await assert.rejects(claimRecovery(f.context,{resume:true}));
 assert.equal((await readdir(join(f.work,'recovery'))).filter(n=>n.startsWith('attempt-')).length,2);
});

test('concurrent resume calls cannot both claim an attempt',async t=>{
 const f=await fixture(t);await failedAttempt(f);
 const results=await Promise.allSettled([claimRecovery(f.context,{resume:true}),claimRecovery(f.context,{resume:true})]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
});

test('both supervision layers and a dependency phase are required',async t=>{
 for(const details of [{step:'python-dependencies',outerExited:false,innerExited:true},{step:'python-dependencies',outerExited:true,innerExited:false},{step:'assembly-payload',outerExited:true,innerExited:true}]){
  const f=await fixture(t),a=await claimRecovery(f.context);await checkpointTarget(a);
  assert.equal(await finishRecovery(a,details),'blocked');
  await assert.rejects(claimRecovery(f.context,{resume:true}),/INSTALL_RECOVERY_BLOCKED/);
 }
});

test('fixed bytecode changes remain blocked and publish a safe refusal reason',async t=>{
 const f=await fixture(t),a=await claimRecovery(f.context);
 const cache=join(f.target,'.cache/runtimes/windows-x64/python/Lib/__pycache__/ast.cpython-311.pyc');
 await put(cache,'original');await checkpointTarget(a);await put(cache,'changed');
 const reasons=[];
 assert.equal(await finishRecovery(a,{step:'python-dependencies',outerExited:true,innerExited:true,onBlocked:r=>reasons.push(r)}),'blocked');
 assert.deepEqual(reasons,['INSTALL_RECOVERY_CHANGED']);
 const record=JSON.parse(await readFile(join(a.dir,'outcome.json'),'utf8'));
 assert.equal(record.blockReason,'INSTALL_RECOVERY_CHANGED');
 await assert.rejects(claimRecovery(f.context,{resume:true}),/INSTALL_RECOVERY_BLOCKED/);
});

test('a blocked second failure never falls back to first resumable outcome',async t=>{
 const f=await fixture(t);await failedAttempt(f);const a=await claimRecovery(f.context,{resume:true});
 await finishRecovery(a,{step:'python-dependencies',outerExited:false,innerExited:true});
 await assert.rejects(claimRecovery(f.context,{resume:true}),/INSTALL_RECOVERY_BLOCKED/);
});

test('different package identity and changed inventory fail before claiming',async t=>{
 const f=await fixture(t);await failedAttempt(f);
 await assert.rejects(inspectRecovery(f.work,{...f.binding,packageIdentity:'d'.repeat(64)}),/INSTALL_RECOVERY_IDENTITY/);
 await writeFile(join(f.work,'runtime-inventory.json'),'changed');
 await assert.rejects(inspectRecovery(f.work,f.binding),/INSTALL_RECOVERY_CHANGED/);
});

test('target fixed changes, untracked injection, payload and readiness block recovery',async t=>{
 for(const p of ['.cache/runtimes/windows-x64/python/python.exe','src/hermes-agent/uv.lock','src/hermes-agent/extra.py','.cache/preparation/project/.git/config','launch.bat','.cache/runtimes/windows-x64/ready.flag','.cache/p2-npmrc','src/extra.py','.cache/preparation/extra.json','.cache/extra-config','logs/extra.json']){
  const f=await fixture(t);await failedAttempt(f);await put(join(f.target,p),'unexpected');
  await assert.rejects(verifyTargetCheckpoint(f.context),/INSTALL_RECOVERY_(CHANGED|BLOCKED)/);
  await assert.rejects(claimRecovery(f.context,{resume:true}));
 }
});

test('links inside even a generated cache cannot redirect resume outside the target',async t=>{
 const f=await fixture(t);await failedAttempt(f);const outside=join(f.root,'outside');await mkdir(outside);
 await symlink(outside,join(f.target,'.cache','uv-cache'),process.platform==='win32'?'junction':'dir');
 await assert.rejects(verifyTargetCheckpoint(f.context),/INSTALL_RECOVERY_LINK/);
});

test('empty injected fixed directories and generated roots replaced with files are rejected',async t=>{
 for(const p of ['src/hermes-agent/extra-empty','.cache/extra-empty','.cache/uv-cache','.cache/runtimes/windows-x64/venv']){
  const f=await fixture(t);await failedAttempt(f);
  if(p.endsWith('extra-empty'))await mkdir(join(f.target,p));else await put(join(f.target,p),'not a directory');
  await assert.rejects(verifyTargetCheckpoint(f.context),/INSTALL_RECOVERY_CHANGED/);
 }
});

test('old scenes are not upgraded by inventing a checkpoint',async t=>{
 const root=await mkdtemp(join(tmpdir(),'installer-legacy-'));t.after(()=>rm(root,{recursive:true,force:true}));
 await writeFile(join(root,'online-result.json'),JSON.stringify({status:'failed-preserved',commandTreeExited:true}));
 await assert.rejects(inspectRecovery(root,{}),/INSTALL_RECOVERY_LEGACY/);
 assert.deepEqual(await readdir(root),['online-result.json']);
});

test('redirected preparation scratch and profile fail before creating a new attempt',async t=>{
 for(const name of ['tmp','profile']){
  const f=await fixture(t);await failedAttempt(f);
  const outside=join(f.root,'outside');await mkdir(outside);
  await rm(join(f.work,name),{recursive:true});
  await symlink(outside,join(f.work,name),process.platform==='win32'?'junction':'dir');
  await assert.rejects(inspectRecovery(f.work,f.binding),/INSTALL_RECOVERY_LINK/);
  assert.deepEqual(await readdir(outside),[]);
  assert.deepEqual((await readdir(join(f.work,'recovery'))).filter(n=>n.startsWith('attempt-')),['attempt-000000']);
 }
});

test('preparation npm configuration must remain an empty ordinary file',async t=>{
 const f=await fixture(t);await failedAttempt(f);await writeFile(join(f.work,'empty-npmrc'),'unexpected config');
 await assert.rejects(inspectRecovery(f.work,f.binding),/INSTALL_RECOVERY_CHANGED/);
});

test('only the declared web workspace junction survives a confirmed build failure',async t=>{
 const f=await fixture(t),web=join(f.target,'src/hermes-agent/web');
 await put(join(web,'package.json'),JSON.stringify({name:'@fixture/dashboard'}));
 await failedAttempt(f);
 const modules=join(f.target,'src/hermes-agent/node_modules');await mkdir(join(modules,'@fixture'),{recursive:true});
 await symlink(web,join(modules,'@fixture/dashboard'),process.platform==='win32'?'junction':'dir');
 await verifyTargetCheckpoint(f.context);
 const next=await claimRecovery(f.context,{resume:true});await claimAssembler(f.options(next));
 assert.equal(await finishRecovery(next,{step:'dashboard-build',innerExited:true,outerExited:true}),'resumable');
 await symlink(web,join(modules,'wrong-name'),process.platform==='win32'?'junction':'dir');
 await assert.rejects(verifyTargetCheckpoint(f.context),/INSTALL_RECOVERY_LINK/);
});

test('dependency links reject external destinations and ancestor cycles',async t=>{
 for(const kind of ['outside','cycle']){
  const f=await fixture(t);await failedAttempt(f);
  const modules=join(f.target,'src/hermes-agent/node_modules');await mkdir(modules);
  const outside=join(f.root,'outside');await mkdir(outside);
  await symlink(kind==='outside'?outside:modules,join(modules,'redirect'),process.platform==='win32'?'junction':'dir');
  await assert.rejects(verifyTargetCheckpoint(f.context),/INSTALL_RECOVERY_LINK/);
 }
});

test('npm bin file links inside the same dependency tree remain usable for recovery',{skip:process.platform==='win32'},async t=>{
 const f=await fixture(t);await failedAttempt(f);
 const modules=join(f.target,'.cache/preparation/project/workbench/node_modules');
 await put(join(modules,'tool/bin.js'),'synthetic generated tool');await mkdir(join(modules,'.bin'));
 await symlink('../tool/bin.js',join(modules,'.bin/tool'));
 await verifyTargetCheckpoint(f.context);
});
