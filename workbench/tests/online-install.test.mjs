import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm,symlink} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {installOnlineExperiment,installationEnvironment,ONLINE_BOOTSTRAP_PATHS} from '../scripts/install-online-experiment.mjs';
import {isMaterialPath} from '../scripts/material-path.mjs';
import {BOOTSTRAP_PATHS} from '../../scripts/shell-update-policy.mjs';
import {claimAssembler,checkpointTarget} from '../scripts/installer-recovery.mjs';

const baseline='28044757aabd34010bd9f5f3e3f82b0906b46241',commit='a'.repeat(40);
const hash=b=>createHash('sha256').update(b).digest('hex');
const releaseBytes=await readFile(new URL('../../manifests/portable-release.json',import.meta.url));
const release=JSON.parse(releaseBytes);
test('shipping installer exposes only new-install and same-package resume modes',async()=>{
 const source=await readFile(new URL('../scripts/install-online-experiment.mjs',import.meta.url),'utf8');
 assert.equal(source.includes('installer-legacy-inspect'),false);
 assert.equal(source.includes('INSPECT-LEGACY'),false);
 assert.ok(source.includes("['INSTALL','RESUME'].includes(mode)"));
});
const updaterFiles=BOOTSTRAP_PATHS;
const updaterBytes=new Map(await Promise.all(updaterFiles.map(async path=>[path,await readFile(new URL('../../'+path,import.meta.url))])));
async function put(path,data){await mkdir(dirname(path),{recursive:true});await writeFile(path,data);}
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'online-test-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const packageRoot=join(root,'package'),target=join(root,'new-target');await mkdir(packageRoot);
 const gitArchive=Buffer.from('synthetic executable - never run');
 const lock={components:[{id:'portablegit',source:{size_bytes:gitArchive.length},integrity:{sha256:hash(gitArchive)}}]};
 const lockBytes=Buffer.from(JSON.stringify(lock));
 const payload=new Map([
  ['runtime/python/python.exe','synthetic'],['runtime/node/node.exe','synthetic'],
  ['runtime/node/node_modules/npm/bin/npm-cli.js','synthetic'],['runtime/uv/uv.exe','synthetic'],['runtime/bin/rg.exe','synthetic'],
  ['runtime/python/Lib/site-packages/setuptools/script (dev).tmpl','synthetic resource'],
  ['archives/portablegit.exe',gitArchive],['archives/project.bundle','synthetic bundle - never executed'],['runtime-components.windows-x64.json',lockBytes],
  ['manifests/portable-release.json',releaseBytes],
 ]);
 const files=[];for(const [path,value] of payload){const data=Buffer.from(value);await put(join(packageRoot,path),data);files.push({path,size:data.length,sha256:hash(data)});}
 const manifest={schema:1,kind:'online-native-experiment',projectSource:'bundled-git',baseline,projectCommit:commit,version:release.version,release_ready:false,files};
 const manifestPath=join(packageRoot,'online-package.json');await writeFile(manifestPath,JSON.stringify(manifest));
 const calls=[];let active=0,maximum=0;
 const run=async(file,args,settings,limits)=>{
  active++;maximum=Math.max(maximum,active);
  try{
   calls.push({file,args,settings,limits});await Promise.resolve();
   if(args[0]==='-y'){
    const runtime=args[1].slice(2);await put(join(runtime,'cmd','git.exe'),'synthetic');await put(join(runtime,'bin','bash.exe'),'synthetic');return '';
   }
   if(args[0]==='init')return '';
   if(args[0]==='-C'){
    if(args[2]==='rev-parse')return args[1].endsWith('project')?commit:baseline;
    if(args[2]==='checkout'&&args[1].endsWith('project')){
     await put(join(args[1],'manifests','runtime-components.windows-x64.json'),lockBytes);
     await put(join(args[1],'manifests','portable-release.json'),releaseBytes);
     for(const [path,bytes] of updaterBytes)await put(join(args[1],path),bytes);
    }
    return '';
   }
   assert.ok(args[0].endsWith('prepare-native-experiment.mjs'));assert.equal(args[2],'--apply-experimental');
   const config=JSON.parse(await readFile(args[1],'utf8'));assert.equal(config.projectCommit,commit);assert.equal(config.entryScope,'cli-and-dashboard');assert.equal(config.target,target);
   const inventory=JSON.parse(await readFile(config.inventory,'utf8'));assert.equal(inventory.kind,'approved-local-runtime');assert.equal(inventory.componentLockSha256,hash(lockBytes));
   assert.ok(inventory.files.some(f=>f.path.endsWith('script (dev).tmpl')));
   const finalLock=Buffer.from(JSON.stringify({experimental_native:{projectCommit:commit,release_ready:false,entryScope:'cli-and-dashboard'}}));
   const result={status:'prepared-not-accepted',baseline,projectCommit:commit,entryScope:'cli-and-dashboard'};
   await put(join(target,'manifests','runtime-components.windows-x64.json'),finalLock);
   await put(join(target,'manifests','portable-release.json'),releaseBytes);
   for(const [path,bytes] of updaterBytes)await put(join(target,path),bytes);
   await put(join(target,'updates/shell-bootstrap.json'),JSON.stringify({schema:1,files:[...updaterBytes].map(([path,bytes])=>({path,sha256:hash(bytes)}))}));
   await put(join(target,'updates/shell-installed.json'),JSON.stringify({schema:1,version:release.version,projectCommit:commit,files:[{path:'manifests/portable-release.json',sha256:hash(releaseBytes)}]}));
   await put(join(target,'.cache','runtimes','windows-x64','ready.flag'),hash(finalLock));
   await put(join(target,'logs','diagnostics','native-experiment-preparation.json'),JSON.stringify(result));
   for(const p of ['workbench/dist/index.html','src/hermes-agent/hermes_cli/web_dist/index.html'])await put(join(target,p),'synthetic');
   return JSON.stringify(result);
  }finally{active--;}
 };
 return {root,options:{packageRoot,target},manifest,manifestPath,calls,run,maximum:()=>maximum,
  deps:{platform:'win32',host:{SystemRoot:join(root,'windows'),PRIVATE_TOKEN:'do-not-inherit'},run}};
}

test('standalone installer readback contract includes every immutable bootstrap module',()=>{
 assert.deepEqual([...ONLINE_BOOTSTRAP_PATHS].sort(),[...BOOTSTRAP_PATHS].sort());
 assert.ok(ONLINE_BOOTSTRAP_PATHS.includes('scripts/shell-update-host.mjs'));
});
test('vendor bracket executable is accepted and runtime inventory precedes all source operations',async t=>{
 const f=await fixture(t),events=[];
 assert.equal(isMaterialPath('git/usr/bin/[.exe'),true);
 for(const p of ['../[.exe','git/CON.exe','git/a:stream','git/a\\b','git/a.'])assert.equal(isMaterialPath(p),false);
 await installOnlineExperiment(f.options,{...f.deps,event:e=>events.push(e),run:async(file,args,settings,limits)=>{
  const out=await f.run(file,args,settings,limits);
  if(args[0]==='-y')await put(join(args[1].slice(2),'usr/bin/[.exe'),'vendor bracket fixture');
  if(args.includes('fetch'))assert.ok(events.some(e=>e.step==='runtime-inventory'&&e.state==='completed'));
  if(args.includes('https://github.com/NousResearch/hermes-agent.git')&&args.includes('fetch')){
   assert.ok(args.includes('--progress'));assert.equal(typeof settings.onProgress,'function');
  }
  return out;
 }});
});
test('invalid extracted runtime path fails before any source download',async t=>{
 const f=await fixture(t);
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(file,args,settings,limits)=>{
  const out=await f.run(file,args,settings,limits);
  if(args[0]==='-y')await put(join(args[1].slice(2),'usr/bad:name'),'fixture');
  return out;
 }}),/ONLINE_INSTALL_FAILED_RUNTIME/);
 assert.equal(f.calls.some(c=>c.args.includes('fetch')),false);
});
test('online chain uses exact source revisions, owned scratch, fresh assembly and artifact readback',async t=>{
 const f=await fixture(t);const result=await installOnlineExperiment(f.options,f.deps);
 assert.equal(result.status,'prepared-not-accepted');assert.equal(result.release_ready,false);assert.equal(f.maximum(),1);
 assert.equal(result.version,release.version);
 const assembly=f.calls.find(c=>c.args.includes('--apply-experimental'));
 assert.equal(assembly.settings.scope,'assembly');assert.equal(assembly.settings.timeoutMs,2*60*60*1000);
 assert.ok(f.calls.filter(c=>c!==assembly).every(c=>c.settings.scope==='command'&&c.settings.timeoutMs<=30*60*1000));
 assert.equal(f.calls.filter(c=>c.args.includes('fetch')).length,2);
 const fetches=f.calls.filter(c=>c.args.includes('fetch'));
 assert.ok(fetches.every(c=>c.args.includes('credential.helper=')));
 assert.ok(fetches[0].args.includes(join(f.options.packageRoot,'archives/project.bundle')));
 assert.equal(fetches[0].args.includes('--depth=1'),false);
 assert.ok(fetches[1].args.includes('--depth=1'));
 assert.ok(f.calls.some(c=>c.args[2]==='bundle'&&c.args[3]==='verify'));
 assert.equal(f.calls.some(c=>c.args.includes('https://github.com/Zzgj/Hermes-USB-Portable.git')),false);
 for(const c of f.calls){assert.equal(c.settings.env.PRIVATE_TOKEN,undefined);assert.equal(c.limits.scratch,join(result.work,'tmp'));}
 assert.equal(JSON.parse(await readFile(join(result.work,'recovery/attempt-000000/online-result.json'),'utf8')).status,'prepared-not-accepted');
 assert.equal(JSON.parse(await readFile(join(result.work,'recovery/attempt-000000/online-result.json'),'utf8')).version,release.version);
});

test('project source mode and missing bundle refuse before staging without remote fallback',async t=>{
 const f=await fixture(t);
 for(const source of [undefined,'remote','../project.bundle']){
  f.manifest.projectSource=source;await writeFile(f.manifestPath,JSON.stringify(f.manifest));
  await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_MANIFEST_INVALID/);
 }
 f.manifest.projectSource='bundled-git';f.manifest.files=f.manifest.files.filter(p=>p.path!=='archives/project.bundle');
 await writeFile(f.manifestPath,JSON.stringify(f.manifest));
 await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_PACKAGE_INCOMPLETE/);
 assert.equal(f.calls.length,0);assert.deepEqual(await readdir(f.root),['package']);
});

test('preflight failure reports its exact step and reason without staging',async t=>{
 const f=await fixture(t),events=[];await writeFile(f.manifestPath,'not json PRIVATE');
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,event:e=>events.push(e)}),/INSTALL_RECORD_INVALID/);
 assert.deepEqual(events.map(e=>e.state),['started','failed']);
 assert.equal(events.at(-1).step,'package-verify');assert.equal(events.at(-1).reason,'INSTALL_RECORD_INVALID');
 assert.equal(JSON.stringify(events).includes('PRIVATE'),false);assert.equal(f.calls.length,0);
});

test('nested early assembly failure reaches outer receipt even before target exists',async t=>{
 const f=await fixture(t),events=[];
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,event:e=>events.push(e),run:async(file,args,settings,limits)=>{
  if(args.includes('--apply-experimental')){
   const config=JSON.parse(await readFile(args[1],'utf8'));
   await writeFile(config.progressFile+'.events',[
    {schema:1,step:'assembly-inspect',state:'started'},
    {schema:1,step:'assembly-inspect',state:'failed',reason:'EXPERIMENT_MATERIAL_CHANGED',exitCode:7,commandTreeExited:true,stderr:'PRIVATE'},
   ].map(e=>JSON.stringify(e)+'\n').join(''));
   throw Object.assign(new Error('COMMAND_FAILED'),{treeExited:false,exitCode:1});
  }
  return f.run(file,args,settings,limits);
 }}),/ONLINE_INSTALL_FAILED_DEPENDENCIES_AND_ASSETS/);
 const work=(await readdir(f.root)).find(p=>p.startsWith('.hermes-online-'));
 const receipt=JSON.parse(await readFile(join(f.root,work,'recovery/attempt-000000/online-result.json')));
 assert.equal(receipt.step,'assembly-inspect');assert.equal(receipt.reason,'EXPERIMENT_MATERIAL_CHANGED');
 assert.equal(receipt.exitCode,7);assert.equal(receipt.commandTreeExited,false,'child record cannot replace outer teardown proof');
 assert.deepEqual(events.filter(e=>e.step==='assembly-inspect').map(e=>e.state),['started','failed']);
 assert.equal(JSON.stringify(events).includes('PRIVATE'),false);
 assert.equal((await readdir(f.root)).includes('new-target'),false);
});

test('kernel network failure retries once in a different directory with command-local proxy and fixed commit',async t=>{
 const f=await fixture(t),events=[];let failed=false;
 const run=async(file,args,settings,limits)=>{
  if(args.includes('fetch')&&args.includes('https://github.com/NousResearch/hermes-agent.git')&&!failed){
   failed=true;f.calls.push({file,args,settings});throw Object.assign(new Error('NETWORK_CONNECT'),{treeExited:true,exitCode:128});
  }
  return f.run(file,args,settings,limits);
 };
 const options={...f.options,proxyUrl:'http://127.0.0.1:7897'};
 await installOnlineExperiment(options,{...f.deps,run,event:e=>events.push(e)});
 const fetches=f.calls.filter(c=>c.args.includes('fetch')&&c.args.includes('https://github.com/NousResearch/hermes-agent.git'));
 assert.equal(fetches.length,2);assert.notEqual(fetches[0].args[1],fetches[1].args[1]);
 assert.ok(fetches[0].args.includes('http.proxy='));assert.ok(fetches[1].args.includes('http.proxy='+options.proxyUrl));
 for(const c of fetches){assert.equal(c.args.at(-1),baseline);assert.ok(c.args.includes('http.sslVerify=true'));assert.ok(c.args.includes('http.lowSpeedTime=60'));assert.equal(c.settings.env.HTTPS_PROXY,undefined);}
 assert.ok(events.some(e=>e.state==='retry-proxy'));assert.ok(events.some(e=>e.step==='kernel-fetch-proxy'&&e.state==='completed'));
 const assembly=f.calls.find(c=>c.args.includes('--apply-experimental'));
 assert.equal(assembly.settings.env.HTTPS_PROXY,options.proxyUrl);
});

test('production source caller refuses non-network and unconfirmed-cleanup retries and stores safe reason',async t=>{
 for(const [reason,treeExited] of [['NETWORK_CONNECT',false],['NETWORK_TLS',true],['INSTALL_DISK_FULL',true],['GIT_REVISION_MISSING',true]]){
  const f=await fixture(t);let attempts=0;
  await assert.rejects(installOnlineExperiment({...f.options,proxyUrl:'http://127.0.0.1:7897'},{...f.deps,run:async(file,args,settings,limits)=>{
   if(args.includes('ls-remote')){attempts++;throw Object.assign(new Error(reason),{treeExited,exitCode:128,stderr:'SECRET'});}
   return f.run(file,args,settings,limits);
  }}),/ONLINE_INSTALL_FAILED_SOURCE/);
  assert.equal(attempts,1);const work=(await readdir(f.root)).find(p=>p.startsWith('.hermes-online-'));
  const text=await readFile(join(f.root,work,'online-result.json'),'utf8'),receipt=JSON.parse(text);
  assert.equal(receipt.reason,reason);assert.equal(receipt.commandTreeExited,treeExited);assert.equal(receipt.step,'kernel-probe-direct');assert.equal(receipt.exitCode,128);assert.ok(!text.includes('SECRET'));
 }
});

test('bundle verification failure is retained without fetching or falling back to remote source',async t=>{
 const f=await fixture(t);let verified=false;
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(...args)=>{
  if(args[1][2]==='bundle'){verified=true;throw new Error('synthetic-invalid-bundle');}
  return f.run(...args);
 }}),/ONLINE_INSTALL_FAILED_SOURCE/);
 assert.equal(verified,true);assert.equal(f.calls.some(c=>c.args.includes('fetch')),false);
});

test('package version mismatch refuses before staging or commands',async t=>{
 const f=await fixture(t);f.manifest.version='beta0.0.1';await writeFile(f.manifestPath,JSON.stringify(f.manifest));
 await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_RELEASE_INVALID/);
 assert.equal(f.calls.length,0);assert.deepEqual(await readdir(f.root),['package']);
});

test('fetched release bytes must match package before dependency commands',async t=>{
 const f=await fixture(t);
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(...args)=>{
  const output=await f.run(...args);const a=args[1];
  if(a[0]==='-C'&&a[2]==='checkout'&&a[1].endsWith('project'))await writeFile(join(a[1],'manifests/portable-release.json'),'{}');
  return output;
 }}),/ONLINE_INSTALL_FAILED_SOURCE/);
 assert.ok(f.calls.every(c=>!c.args[0].endsWith('prepare-native-experiment.mjs')));
});

test('installed release mismatch cannot publish a successful receipt',async t=>{
 const f=await fixture(t);
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(...args)=>{
  const output=await f.run(...args);
  if(args[1][0].endsWith('prepare-native-experiment.mjs'))await writeFile(join(f.options.target,'manifests/portable-release.json'),'{}');
  return output;
 }}),/ONLINE_INSTALL_FAILED_READBACK/);
 const work=(await readdir(f.root)).find(p=>p.startsWith('.hermes-online-'));
 assert.equal(JSON.parse(await readFile(join(f.root,work,'recovery/attempt-000000/online-result.json'),'utf8')).status,'failed-preserved');
});

test('confirmed nested dependency failure resumes without runtime extraction or source fetch',async t=>{
 const f=await fixture(t);let first=true,assemblyCalls=0;
 const run=async(file,args,settings,limits)=>{
  if(!args.includes('--apply-experimental'))return f.run(file,args,settings,limits);
  assemblyCalls++;
  const config=JSON.parse(await readFile(args[1],'utf8'));
  const recovery=await claimAssembler(config);
  if(first){
   first=false;
   for(const p of ['.cache/runtimes/windows-x64/python/python.exe','.cache/preparation/project/package.json','src/hermes-agent/uv.lock'])await put(join(f.options.target,p),'fixed fixture');
   await mkdir(join(f.options.target,'data'));
   await put(join(f.options.target,'logs/diagnostics/p2-install-active.json'),JSON.stringify({schema:1,kind:'native-experiment-preparation',recovery:'preserve-and-review',release_ready:false}));
   await checkpointTarget(recovery);
   await put(join(f.options.target,'.cache/uv-cache/kept'),'cached fixture');
   await writeFile(config.progressFile+'.events',JSON.stringify({schema:1,step:'python-dependencies',state:'failed',reason:'DEPENDENCY_DOWNLOAD',exitCode:1,commandTreeExited:true})+'\n');
   throw Object.assign(new Error('COMMAND_FAILED'),{treeExited:true,exitCode:1});
  }
  assert.equal(config.resume,true);assert.equal(config.recoveryAttempt,1);
  assert.equal(await readFile(join(f.options.target,'.cache/uv-cache/kept'),'utf8'),'cached fixture');
  const out=await f.run(file,args,settings,limits);
  await rm(join(f.options.target,'logs/diagnostics/p2-install-active.json'));
  return out;
 };
 let work;
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run}),e=>{work=e.work;return e.recoveryState==='resumable'&&e.diagnostic.reason==='DEPENDENCY_DOWNLOAD';});
 const before=f.calls.length;
 const result=await installOnlineExperiment({...f.options,resumeWork:work},{...f.deps,run});
 assert.equal(result.status,'prepared-not-accepted');assert.equal(assemblyCalls,2);
 assert.equal(f.calls.slice(before).some(c=>c.args[0]==='-y'||c.args.includes('fetch')),false);
 assert.equal(JSON.parse(await readFile(join(work,'recovery/attempt-000001/outcome.json'))).state,'complete');
 const beforeRejected=f.calls.length;
 await assert.rejects(installOnlineExperiment({...f.options,resumeWork:work},{...f.deps,run}));
 assert.equal(f.calls.length,beforeRejected);
});

test('existing destination preserves sentinel and launches zero commands',async t=>{
 const f=await fixture(t);await put(join(f.options.target,'sentinel'),'keep');
 await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_NEW_TARGET_REQUIRED/);
 assert.equal(await readFile(join(f.options.target,'sentinel'),'utf8'),'keep');assert.equal(f.calls.length,0);
});

test('changed or unlisted material and traversal manifest fail before staging',async t=>{
 const f=await fixture(t);await put(join(f.options.packageRoot,'runtime','extra.dll'),'not listed');
 await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_UNLISTED_PACKAGE_FILE/);
 await rm(join(f.options.packageRoot,'runtime','extra.dll'));
 await writeFile(join(f.options.packageRoot,'runtime','node','node.exe'),'changed');
 await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_PACKAGE_CHANGED/);
 f.manifest.files[0].path='../outside';await writeFile(f.manifestPath,JSON.stringify(f.manifest));
 await assert.rejects(installOnlineExperiment(f.options,f.deps),/ONLINE_MANIFEST_INVALID/);
 assert.equal(f.calls.length,0);assert.deepEqual(await readdir(f.root),['package']);
});

test('linked parent and overlapping root are rejected without commands',async t=>{
 const f=await fixture(t);const link=join(f.root,'linked');await symlink(f.options.packageRoot,link,process.platform==='win32'?'junction':'dir');
 await assert.rejects(installOnlineExperiment({...f.options,target:join(link,'new')},f.deps),/ONLINE_LINK_REJECTED/);
 await assert.rejects(installOnlineExperiment({...f.options,target:join(f.options.packageRoot,'new')},f.deps),/ONLINE_NEW_TARGET_REQUIRED/);
 assert.equal(f.calls.length,0);
});

test('unknown extraction teardown preserves workspace and does not fetch or retry',async t=>{
 const f=await fixture(t);let calls=0;
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async()=>{calls++;throw Object.assign(new Error('private arbitrary detail'),{treeExited:false});}}),/ONLINE_INSTALL_FAILED_RUNTIME/);
 assert.equal(calls,1);const work=(await readdir(f.root)).find(p=>p.startsWith('.hermes-online-'));
 const receipt=await readFile(join(f.root,work,'online-result.json'),'utf8');assert.equal(receipt.includes('private arbitrary detail'),false);
 assert.equal(JSON.parse(receipt).commandTreeExited,false);assert.equal(JSON.parse(receipt).status,'failed-preserved');
});

test('successful command text without matching ready artifact cannot report prepared',async t=>{
 const f=await fixture(t);
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(...args)=>{
  const output=await f.run(...args);if(args[1][0].endsWith('prepare-native-experiment.mjs'))await writeFile(join(f.options.target,'.cache','runtimes','windows-x64','ready.flag'),'wrong');return output;
 }}),/ONLINE_INSTALL_FAILED_READBACK/);
});

test('changed host bootstrap cannot be accepted after otherwise successful preparation',async t=>{
 const f=await fixture(t);let injected=false;
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(...args)=>{
  const output=await f.run(...args);
  if(args[1][0].endsWith('prepare-native-experiment.mjs')){injected=true;await writeFile(join(f.options.target,'scripts/shell-update-host.mjs'),'altered-bootstrap');}
  return output;
 }}),/ONLINE_INSTALL_FAILED_READBACK/);
 assert.equal(injected,true);
 const work=(await readdir(f.root)).find(p=>p.startsWith('.hermes-online-'));
 assert.equal(JSON.parse(await readFile(join(f.root,work,'recovery/attempt-000000/online-result.json'))).status,'failed-preserved');
});
test('source identity mismatch stops before dependency installation',async t=>{
 const f=await fixture(t);
 await assert.rejects(installOnlineExperiment(f.options,{...f.deps,run:async(...args)=>args[1][2]==='rev-parse'?'b'.repeat(40):f.run(...args)}),/ONLINE_INSTALL_FAILED_SOURCE/);
 assert.ok(f.calls.every(c=>!c.args[0].endsWith('prepare-native-experiment.mjs')));
});

test('material grammar accepts pinned Python resources but denies Windows aliases and traversal',()=>{
 for(const path of ['python/Lib/site-packages/setuptools/launcher manifest.xml','python/Lib/site-packages/setuptools/script (dev).tmpl','python/Lib/site-packages/setuptools/_vendor/jaraco/text/Lorem ipsum.txt'])assert.equal(isMaterialPath(path),true,path);
 for(const path of ['../x','a/../x','/x','a\\x','a:stream','x/CON.txt','x/lpt1','a//b','a/aux','a./b','a /b','a\0b'])assert.equal(isMaterialPath(path),false,path);
});

test('production coordinator emits actual file counts and safely forwards nested file measurements',async t=>{
 const f=await fixture(t),events=[];
 await installOnlineExperiment(f.options,{...f.deps,event:e=>events.push(e),run:async(...args)=>{
  const output=await f.run(...args);
  if(args[1][0].endsWith('prepare-native-experiment.mjs')){
   const config=JSON.parse(await readFile(args[1][1],'utf8'));
   await writeFile(config.progressFile+'.events',JSON.stringify({schema:1,step:'assembly-runtime',state:'progress',measurement:{unit:'files',current:4,total:10,private:'SYNTHETIC_SECRET'},stderr:'SYNTHETIC_SECRET'})+'\n');
  }
  return output;
 }});
 for(const step of ['package-verify','runtime-copy','runtime-inventory']){
  const event=events.find(e=>e.step===step&&e.state==='progress');assert.ok(event,step);
  assert.equal(event.measurement.unit,'files');assert.equal(event.measurement.current,event.measurement.total);
 }
 const nested=events.find(e=>e.step==='assembly-runtime'&&e.state==='progress');
 assert.deepEqual(nested.measurement,{unit:'files',current:4,total:10,percent:40});
 assert.equal(JSON.stringify(events).includes('SYNTHETIC_SECRET'),false);
});

test('environment drops private configuration and non-Windows invocation fails before filesystem access',async()=>{
 const env=installationEnvironment('/owned','/owned/runtime',{SystemRoot:'/windows',API_KEY:'synthetic',NODE_OPTIONS:'untrusted',HTTP_PROXY:'private'});
 for(const key of ['API_KEY','NODE_OPTIONS','HTTP_PROXY'])assert.equal(env[key],undefined);
 await assert.rejects(installOnlineExperiment({packageRoot:'/missing',target:'/missing/new'},{platform:'linux'}),/WINDOWS_REQUIRED/);
});
