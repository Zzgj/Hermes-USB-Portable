import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,lstat,symlink,cp,rename} from 'node:fs/promises';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {inspectExperiment,prepareExperiment,runExperimentCli} from '../scripts/prepare-native-experiment.mjs';
import {parseInstallerFailureFrame} from '../scripts/installer-diagnostics.mjs';
import {packageFiles} from '../scripts/package-policy.mjs';
import {NATIVE_BASELINE} from '../scripts/native-entry-adapters.mjs';
import {BOOTSTRAP_PATHS} from '../../scripts/shell-update-policy.mjs';
import {recoveryBinding,createRecovery,claimRecovery,finishRecovery} from '../scripts/installer-recovery.mjs';

// All child commands are counted synchronous doubles. No executable in the
// fixture is run; this suite is NOT Windows/npm/uv/build/entry acceptance.
const repo=fileURLToPath(new URL('../../',import.meta.url));
const projectCommit='a'.repeat(40);
const hash=b=>createHash('sha256').update(b).digest('hex');
const componentLockSha256=hash(readFileSync(join(repo,'manifests/runtime-components.windows-x64.json')));
const shell=['launch.bat','P2-Workbench.bat','scripts/start-p2-workbench.ps1','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1'];
const trackedShell=[...new Set([...shell,...BOOTSTRAP_PATHS,'manifests/runtime-components.windows-x64.json','manifests/portable-release.json'])];
const runtimeFiles=['python/python.exe','node/node.exe','node/node_modules/npm/bin/npm-cli.js','uv/uv.exe','git/cmd/git.exe','git/bin/bash.exe'];
const exists=async p=>{try{await lstat(p);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}};
function put(path,bytes){mkdirSync(dirname(path),{recursive:true});writeFileSync(path,bytes);}
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'native-experiment-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const source=join(root,'input-source'),runtime=join(root,'input-runtime'),inventory=join(root,'inventory.json'),target=join(root,'target');
 await mkdir(source);await mkdir(runtime);
 const files=[];
 for(const path of runtimeFiles){const bytes=Buffer.from('synthetic runtime '+path);put(join(runtime,path),bytes);files.push({path,size:bytes.length,sha256:hash(bytes)});}
 await writeFile(inventory,JSON.stringify({schema:1,kind:'approved-local-runtime',componentLockSha256,files}));
 const options={project:repo,source,runtime,inventory,target,projectCommit};
 const calls=[];
 function run(file,args,settings){
  calls.push({file,args,settings});
  if(args[0]==='-C'){
   if(args[2]==='rev-parse')return args[1]===source||args[1].endsWith('hermes-agent')?NATIVE_BASELINE:projectCommit;
   if(args[2]==='status')return '';
   if(args[2]==='ls-files')return trackedShell.join('\0')+'\0';
   if(['checkout','remote'].includes(args[2]))return '';
  }
  if(args[0]==='clone'){
   const destination=args.at(-1);mkdirSync(destination,{recursive:true});
   if(destination.endsWith('project')){
    for(const p of new Set([...packageFiles,...trackedShell]))put(join(destination,p),readFileSync(join(repo,p)));
   }else put(join(destination,'hermes_cli','main.py'),'# synthetic source');
   return '';
  }
  if(args[0]==='--version')return 'v22.22.3';
  if(args[1]==='--version')return '10.9.0';
  if(args.some(a=>a.endsWith('/installer-python-config.py')))return 'override-dependencies = ["synthetic>=1"]\nexclude-newer = "14 days"\n[exclude-newer-package]\nwheel = false';
  if(args[0]==='-I')return '3.11.15';
  if(args[0]==='sync'){put(join(target,'.cache','runtimes','windows-x64','venv','Scripts','python.exe'),'synthetic venv');return '';}
  if(args[0]==='pip')return '';
  if(args[1]==='ci')return '';
  if(args[1]==='run'&&args[2]==='build'){
   if(settings.cwd.endsWith('hermes-agent'))put(join(settings.cwd,'hermes_cli','web_dist','index.html'),'synthetic dashboard');
   else put(join(settings.cwd,'dist','index.html'),'synthetic workbench');
   return '';
  }
  throw new Error('Unexpected synthetic command');
 }
 return {root,options,calls,run,files,deps:{platform:'win32',run,host:{SystemRoot:'C:\\Windows',PATH:'synthetic-host-path',PRIVATE_TOKEN:'must-not-copy'}}};
}

test('explicit dependency proxy reaches uv and npm without importing private host environment',async t=>{
 const f=await fixture(t),events=[];
 await prepareExperiment({...f.options,proxyUrl:'http://127.0.0.1:7897'},{...f.deps,apply:true,progress:e=>events.push(e)});
 const downloads=f.calls.filter(c=>c.args[0]==='sync'||c.args[1]==='ci');assert.equal(downloads.length,3);
 for(const c of downloads){assert.equal(c.settings.env.HTTPS_PROXY,'http://127.0.0.1:7897');assert.equal(c.settings.env.npm_config_fetch_retries,'1');assert.equal(c.settings.env.PRIVATE_TOKEN,undefined);}
 for(const step of ['python-dependencies','python-check','dashboard-dependencies','dashboard-build','workbench-dependencies','workbench-build'])assert.ok(events.some(e=>e.step===step&&e.state==='completed'),step);
 const receipt=JSON.parse(await readFile(join(f.options.target,'logs/diagnostics/native-experiment-progress.json'),'utf8'));assert.equal(receipt.step,'assembly-guard');assert.equal(receipt.state,'completed');
});

test('assembler preserves the project uv policy, locks dependencies and prevents own bytecode writes',async t=>{
 const f=await fixture(t);
 await prepareExperiment(f.options,{...f.deps,apply:true});
 const sync=f.calls.find(c=>c.args[0]==='sync');
 assert.equal(sync.settings.env.UV_NO_CONFIG,'false');
 assert.equal(sync.settings.env.UV_CONFIG_FILE,join(f.options.target,'.cache/preparation/project/.portable-uv.toml'));
 assert.match(await readFile(sync.settings.env.UV_CONFIG_FILE,'utf8'),/exclude-newer = "14 days"/);
 assert.equal(sync.settings.env.PYTHONDONTWRITEBYTECODE,'1');
 assert.equal(sync.settings.env.UV_LINK_MODE,'copy');
 assert.ok(sync.args.includes('--locked'));assert.ok(sync.args.includes('all'));
 for(const call of f.calls.filter(c=>c.args[0]==='-I'))assert.ok(call.args.includes('-B'));
 assert.ok(f.calls.some(c=>c.args.some(a=>a.endsWith('/installer-python-config.py'))));
});

test('production assembler resumes a confirmed dependency failure without cloning or copying runtimes again',async t=>{
 const f=await fixture(t),work=join(f.root,'work'),project=join(work,'project');
 await mkdir(project,{recursive:true});
 for(const p of ['workbench/scripts','scripts','manifests'])await cp(join(repo,p),join(project,p),{recursive:true});
 const source=join(work,'hermes'),runtime=join(work,'runtime'),inventory=join(work,'runtime-inventory.json');
 await rename(f.options.source,source);await rename(f.options.runtime,runtime);await rename(f.options.inventory,inventory);
 for(const p of ['tmp','profile'])await mkdir(join(work,p));await writeFile(join(work,'empty-npmrc'),'');
 const {prepareExperiment:prepare}=await import(pathToFileURL(join(project,'workbench/scripts/prepare-native-experiment.mjs')).href);
 const binding=recoveryBinding({target:f.options.target,manifest:{projectCommit,baseline:NATIVE_BASELINE,version:'synthetic'},packageIdentity:'c'.repeat(64)});
 const context=await createRecovery(work,binding,'hermes');let failSync=true;
 const run=(file,args,settings)=>{
  if(args[0]==='-C'&&args[1]===source&&args[2]==='rev-parse')return NATIVE_BASELINE;
  if(args[0]==='sync'&&failSync){failSync=false;throw Object.assign(new Error('DEPENDENCY_DOWNLOAD'),{treeExited:true,exitCode:1});}
  return f.run(file,args,settings);
 };
 const options=a=>({...f.options,project,source,runtime,inventory,recoveryWork:work,recoveryAttempt:a.number,recoveryBinding:binding,resume:a.number>0,progressFile:join(a.dir,'progress.json')});
 const first=await claimRecovery(context);
 await assert.rejects(prepare(options(first),{...f.deps,run,apply:true}),e=>e.diagnostic.reason==='DEPENDENCY_DOWNLOAD'&&e.treeExited===true);
 assert.equal(await finishRecovery(first,{step:'python-dependencies',outerExited:true,innerExited:true}),'resumable');
 const before=f.calls.length,next=await claimRecovery(context,{resume:true});
 const result=await prepare(options(next),{...f.deps,run,apply:true});
 assert.equal(result.status,'prepared-not-accepted');
 assert.equal(f.calls.slice(before).some(c=>c.args[0]==='clone'),false);
 assert.equal(await exists(join(f.options.target,'logs/diagnostics/p2-install-active.json')),false);
});

test('plan checks identities and runtime bytes without creating a target or installing',async t=>{
 const {options,calls,deps}=await fixture(t);
 const result=await prepareExperiment(options,deps);
 assert.equal(result.status,'plan-only');assert.equal(await exists(options.target),false);
 assert.ok(calls.every(c=>c.args[0]==='-C'&&['rev-parse','status'].includes(c.args[2])));
});

test('real CLI keeps nonzero exit and a safe failure frame even for invalid config JSON',async t=>{
 const f=await fixture(t),config=join(f.root,'bad-config.json');await writeFile(config,'PRIVATE invalid JSON');
 const result=spawnSync(process.execPath,[join(repo,'workbench/scripts/prepare-native-experiment.mjs'),config,'--apply-experimental'],{encoding:'utf8',timeout:10000});
 assert.equal(result.status,1);assert.equal(result.error,undefined);
 assert.deepEqual(parseInstallerFailureFrame(result.stdout),{step:'assembly-config',reason:'INSTALL_RECORD_INVALID',exitCode:null});
 assert.equal((result.stdout+result.stderr).includes('PRIVATE'),false);
 assert.equal(await exists(f.options.target),false);
});

test('CLI failure channel covers guards before the progress file can be created',async t=>{
 for(const [patch,reason] of [
  [{proxyUrl:'http://PRIVATE@127.0.0.1:7897'},'INSTALL_PROXY_INVALID'],
  [{entryScope:'PRIVATE'},'EXPERIMENT_ENTRY_SCOPE_INVALID'],
  [{progressFile:'PRIVATE'},'INSTALL_PROGRESS_INVALID'],
 ]){
  const f=await fixture(t),config=join(f.root,'config.json'),lines=[];
  await writeFile(config,JSON.stringify({...f.options,...patch}));
  const code=await runExperimentCli([config,'--apply-experimental'],{prepare:options=>prepareExperiment(options,{...f.deps,apply:true}),output:x=>lines.push(x),errorOutput:()=>{}});
  assert.equal(code,1);assert.equal(parseInstallerFailureFrame(lines[0]).reason,reason);assert.equal(lines[0].includes('PRIVATE'),false);
  assert.equal(f.calls.length,0);assert.equal(await exists(f.options.target),false);
 }
 const f=await fixture(t),config=join(f.root,'config.json'),progressFile=join(f.root,'assembly-progress.json'),lines=[];
 await writeFile(progressFile,'keep');await writeFile(config,JSON.stringify({...f.options,progressFile}));
 assert.equal(await runExperimentCli([config,'--apply-experimental'],{prepare:options=>prepareExperiment(options,{...f.deps,apply:true}),output:x=>lines.push(x),errorOutput:()=>{}}),1);
 assert.equal(parseInstallerFailureFrame(lines[0]).reason,'INSTALL_PROGRESS_INVALID');assert.equal(await readFile(progressFile,'utf8'),'keep');
});

test('external progress records inspection failure before target creation and rejects reused paths',async t=>{
 const f=await fixture(t),progressFile=join(f.root,'assembly-progress.json');
 await writeFile(join(f.options.runtime,f.files[0].path),'changed');
 await assert.rejects(prepareExperiment({...f.options,progressFile},{...f.deps,apply:true}),/EXPERIMENT_MATERIAL_CHANGED/);
 const result=JSON.parse(await readFile(progressFile,'utf8'));
 assert.equal(result.step,'assembly-inspect');assert.equal(result.state,'failed');assert.equal(result.reason,'EXPERIMENT_MATERIAL_CHANGED');
 assert.equal(await exists(f.options.target),false);
 const saved=await readFile(progressFile);
 await assert.rejects(prepareExperiment({...f.options,progressFile},{...f.deps,apply:true}),/INSTALL_PROGRESS_INVALID/);
 assert.deepEqual(await readFile(progressFile),saved);
 await assert.rejects(prepareExperiment({...f.options,progressFile:join(f.root,'other.json')},f.deps),/INSTALL_PROGRESS_INVALID/);
});

test('dependency failure persists specific stage, exit and cleanup without any later builds',async t=>{
 for(const [step,match] of [
  ['python-dependencies',a=>a[0]==='sync'],
  ['dashboard-dependencies',(a,s)=>a[1]==='ci'&&s.cwd.endsWith('hermes-agent')],
  ['dashboard-build',(a,s)=>a[1]==='run'&&s.cwd.endsWith('hermes-agent')],
  ['workbench-dependencies',(a,s)=>a[1]==='ci'&&s.cwd.endsWith('workbench')],
  ['workbench-build',(a,s)=>a[1]==='run'&&s.cwd.endsWith('workbench')],
 ]){
  const f=await fixture(t);let failed=false,later=0;
  await assert.rejects(prepareExperiment(f.options,{...f.deps,apply:true,run:(file,args,settings)=>{
   if(failed)later++;
   if(match(args,settings)){failed=true;throw Object.assign(new Error('NETWORK_CONNECT'),{exitCode:9,treeExited:true,stderr:'PRIVATE'});}
   return f.run(file,args,settings);
  }}));
  const text=await readFile(join(f.options.target,'logs/diagnostics/native-experiment-failure.json'),'utf8'),record=JSON.parse(text);
  assert.equal(record.step,step);assert.equal(record.reason,'NETWORK_CONNECT');assert.equal(record.exitCode,9);assert.equal(record.commandTreeExited,true);
  assert.equal(later,0);assert.equal(text.includes('PRIVATE'),false);
  assert.equal(await exists(join(f.options.target,'.cache/runtimes/windows-x64/ready.flag')),false);
 }
});

test('existing target is rejected without commands or modifications',async t=>{
 const {options,calls,deps}=await fixture(t);await mkdir(options.target);await writeFile(join(options.target,'sentinel'),'keep');
 await assert.rejects(prepareExperiment(options,{...deps,apply:true}),/EXPERIMENT_TARGET_EXISTS/);
 assert.equal(calls.length,0);assert.equal(await readFile(join(options.target,'sentinel'),'utf8'),'keep');
});

test('runtime hash mismatch and traversal inventory reject before any command',async t=>{
 const {options,calls,deps,files}=await fixture(t);
 await writeFile(join(options.runtime,files[0].path),'changed');
 await assert.rejects(prepareExperiment(options,deps),/EXPERIMENT_MATERIAL_CHANGED/);
 files[0].path='../outside';await writeFile(options.inventory,JSON.stringify({schema:1,kind:'approved-local-runtime',componentLockSha256,files}));
 await assert.rejects(prepareExperiment(options,deps),/EXPERIMENT_INVENTORY_INVALID/);assert.equal(calls.length,0);
});

test('source SHA mismatch and source env reject without creating target',async t=>{
 const {options,run,deps}=await fixture(t);
 await assert.rejects(inspectExperiment(options,{...deps,run:(file,args,settings)=>args[2]==='rev-parse'?'b'.repeat(40):run(file,args,settings)}),/EXPERIMENT_SOURCE_MISMATCH/);
 await writeFile(join(options.source,'.env'),'synthetic-secret-not-read');
 await assert.rejects(prepareExperiment(options,deps),/EXPERIMENT_SOURCE_ENV_REJECTED/);
 assert.equal(await exists(options.target),false);
});

test('linked runtime and overlapping destination reject',async t=>{
 const {options,deps,root}=await fixture(t);
 await assert.rejects(prepareExperiment({...options,target:join(options.runtime,'nested')},deps),/EXPERIMENT_ROOTS_OVERLAP/);
 const linked=join(root,'linked-runtime');await symlink(options.runtime,linked,process.platform==='win32'?'junction':'dir');
 await assert.rejects(prepareExperiment({...options,runtime:linked},deps),/EXPERIMENT_LINK_REJECTED/);
});

test('apply wires fixed source, fresh venv, both builds and final readiness without launching Hermes',async t=>{
 const {options,calls,deps}=await fixture(t);
 const result=await prepareExperiment(options,{...deps,apply:true});
 assert.equal(result.status,'prepared-not-accepted');assert.equal(result.release_ready,false);
 const root=options.target,runtime=join(root,'.cache','runtimes','windows-x64');
 const lock=await readFile(join(root,'manifests','runtime-components.windows-x64.json'));
 assert.equal((await readFile(join(runtime,'ready.flag'),'utf8')).trim(),hash(lock));
 assert.equal(JSON.parse(lock).components.find(c=>c.id==='hermes-agent').source.commit,NATIVE_BASELINE);
 assert.equal(packageFiles.includes('manifests/portable-release.json'),false,'first-install identity is not a legacy P2 payload');
 assert.deepEqual(await readFile(join(root,'manifests','portable-release.json')),await readFile(join(repo,'manifests','portable-release.json')));
 assert.equal(await exists(join(root,'Update-Shell.bat')),true);
 const updateState=JSON.parse(await readFile(join(root,'updates/shell-installed.json')));
 assert.equal(updateState.version,JSON.parse(await readFile(join(repo,'manifests/portable-release.json'))).version);
 assert.equal(updateState.files.find(f=>f.path==='workbench/dist/index.html').sha256,hash(await readFile(join(root,'workbench/dist/index.html'))));
 assert.equal(await exists(join(root,'logs','diagnostics','p2-install-active.json')),false);
 assert.ok(calls.some(c=>c.args[0]==='sync'&&c.args.includes('--locked')));
 assert.equal(calls.filter(c=>c.args[1]==='run'&&c.args[2]==='build').length,2);
 assert.ok(calls.every(c=>!c.settings.env.PRIVATE_TOKEN));
 assert.ok(calls.every(c=>!c.args.includes('hermes_cli.main')));
 assert.equal(await exists(join(root,'data','.env')),false);
 assert.equal(await exists(join(root,'P2-Workbench.bat')),true);
 assert.equal(await exists(join(root,'scripts','start-p2-workbench.ps1')),true);
});

test('failed dependency command preserves root and marker without ready.flag or later builds',async t=>{
 const {options,calls,run,deps}=await fixture(t);
 const failing=(file,args,settings)=>{if(args[0]==='sync')throw new Error('synthetic dependency failure');return run(file,args,settings);};
 await assert.rejects(prepareExperiment(options,{...deps,run:failing,apply:true}),/EXPERIMENT_PREPARATION_FAILED_PYTHON_DEPENDENCIES/);
 assert.equal(await exists(join(options.target,'logs','diagnostics','p2-install-active.json')),true);
 assert.equal(await exists(join(options.target,'.cache','runtimes','windows-x64','ready.flag')),false);
 assert.equal(calls.filter(c=>c.args[1]==='run').length,0);
 const failure=await readFile(join(options.target,'logs','diagnostics','native-experiment-failure.json'),'utf8');
 assert.equal(failure.includes('synthetic dependency failure'),false);
});

test('CLI-only preparation builds workbench without installing or building the upstream web workspace',async t=>{
 const {options,calls,deps}=await fixture(t);
 const result=await prepareExperiment({...options,entryScope:'cli'},{...deps,apply:true});
 assert.equal(result.entryScope,'cli');assert.equal(result.status,'prepared-not-accepted');
 assert.ok(calls.every(c=>!c.args.includes('--workspace')));
 assert.equal(calls.filter(c=>c.args[1]==='run'&&c.args[2]==='build').length,1);
 assert.equal(await exists(join(options.target,'workbench','dist','index.html')),true);
 assert.equal(await exists(join(options.target,'src','hermes-agent','hermes_cli','web_dist')),false);
 const receipt=JSON.parse(await readFile(join(options.target,'logs','diagnostics','native-experiment-preparation.json'),'utf8'));
 assert.equal(receipt.entryScope,'cli');assert.deepEqual(receipt.dashboard,[]);
 const lock=JSON.parse(await readFile(join(options.target,'manifests','runtime-components.windows-x64.json'),'utf8'));
 assert.equal(lock.experimental_native.entryScope,'cli');assert.equal(lock.experimental_native.release_ready,false);
});

test('unknown entry scope rejects before any filesystem staging or child command',async t=>{
 const {options,calls,deps}=await fixture(t);
 await assert.rejects(prepareExperiment({...options,entryScope:'anything'},{...deps,apply:true}),/EXPERIMENT_ENTRY_SCOPE_INVALID/);
 assert.equal(calls.length,0);assert.equal(await exists(options.target),false);
});

test('assembly awaits supervised commands instead of treating pending output as a source identity',async t=>{
 const {options,run,deps}=await fixture(t);
 let active=0,maximum=0;
 const supervised=async(...args)=>{
  active++;maximum=Math.max(maximum,active);
  await Promise.resolve();
  try{return run(...args);}finally{active--;}
 };
 const result=await prepareExperiment({...options,entryScope:'cli'},{...deps,run:supervised,apply:true});
 assert.equal(result.status,'prepared-not-accepted');assert.equal(maximum,1);assert.equal(active,0);
});

test('unconfirmed supervised teardown stops assembly and preserves its blocked root',async t=>{
 const {options,run,calls,deps}=await fixture(t);
 const supervised=async(file,args,settings)=>{
  await Promise.resolve();
  if(args[0]==='sync')throw Object.assign(new Error('EXPERIMENT_COMMAND_TREE_UNCONFIRMED'),{treeExited:false});
  return run(file,args,settings);
 };
 await assert.rejects(prepareExperiment(options,{...deps,run:supervised,apply:true}),/EXPERIMENT_PREPARATION_FAILED_PYTHON_DEPENDENCIES/);
 assert.equal(await exists(join(options.target,'logs','diagnostics','p2-install-active.json')),true);
 assert.equal(await exists(join(options.target,'.cache','runtimes','windows-x64','ready.flag')),false);
 assert.equal(calls.some(c=>c.args[1]==='ci'||c.args[1]==='run'),false);
 const failure=JSON.parse(await readFile(join(options.target,'logs','diagnostics','native-experiment-failure.json'),'utf8'));
 assert.equal(failure.commandTreeExited,false);assert.equal(failure.status,'failed-preserved');
});

test('final guard rejection restores the blocking marker and never publishes readiness',async t=>{
 const {options,run,deps}=await fixture(t);
 const tamper=(file,args,settings)=>{
  const result=run(file,args,settings);
  if(args[0]==='clone'&&args.at(-1).endsWith('project'))put(join(args.at(-1),'launch.bat'),'synthetic mismatch');
  return result;
 };
 await assert.rejects(prepareExperiment(options,{...deps,run:tamper,apply:true}),/EXPERIMENT_PREPARATION_FAILED_/);
 assert.equal(await exists(join(options.target,'logs','diagnostics','p2-install-active.json')),true);
 assert.equal(await exists(join(options.target,'.cache','runtimes','windows-x64','ready.flag')),false);
 const receipt=JSON.parse(await readFile(join(options.target,'logs','diagnostics','native-experiment-preparation.json'),'utf8'));
 assert.notEqual(receipt.status,'prepared-not-accepted');
});

test('readiness publication failure cannot leave a successful preparation receipt',async t=>{
 const {options,run,deps}=await fixture(t);
 const collision=(file,args,settings)=>{
  const result=run(file,args,settings);
  if(args[0]==='sync')mkdirSync(join(options.target,'.cache','runtimes','windows-x64','ready.flag'));
  return result;
 };
 await assert.rejects(prepareExperiment(options,{...deps,run:collision,apply:true}),/EXPERIMENT_PREPARATION_FAILED_/);
 assert.equal(await exists(join(options.target,'logs','diagnostics','p2-install-active.json')),true);
 const receipt=JSON.parse(await readFile(join(options.target,'logs','diagnostics','native-experiment-preparation.json'),'utf8'));
 assert.notEqual(receipt.status,'prepared-not-accepted');
});
