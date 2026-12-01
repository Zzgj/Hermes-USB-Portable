import {readFile,writeFile,mkdir,lstat,realpath,readdir} from 'node:fs/promises';
import {writeFileSync,renameSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join,dirname,relative,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {packageFiles,allowedPackagePath} from './package-policy.mjs';
import {assertPortableEntryGuard} from './portable-entry-guard.mjs';
import {NATIVE_BASELINE} from './native-entry-adapters.mjs';
import {windowsEnvironment} from './portable-layout.mjs';
import {executeExperimentCommand} from './experiment-command.mjs';
import {isMaterialPath} from './material-path.mjs';
import {allowedShellPath,validRelease,BOOTSTRAP_PATHS} from '../../scripts/shell-update-policy.mjs';
import {validateInstallerProxy,dependencyNetworkEnvironment,createInstallerSteps,safeInstallerFailure,installerFailureFrame} from './installer-diagnostics.mjs';
import {claimAssembler,checkpointTarget} from './installer-recovery.mjs';

// Experimental, opt-in assembly from explicitly supplied LOCAL materials.
// This is not the default P0 bootstrap, an updater, or a runtime downloader.
// npm/uv installation and builds happen only after --apply-experimental.
const repository=fileURLToPath(new URL('../../',import.meta.url));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const fail=code=>{throw new Error(code);};
const requiredRuntime=['python/python.exe','node/node.exe','node/node_modules/npm/bin/npm-cli.js','uv/uv.exe','git/cmd/git.exe','git/bin/bash.exe'];
const runtimeRoots=new Set(['python','node','uv','git','bin']);
const shellFiles=['launch.bat','P2-Workbench.bat','scripts/start-p2-workbench.ps1','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1'];
const secretName=/(^|\/)(?:\.env(?:\..*)?|\.npmrc|\.gitconfig|auth\.json|credentials?)(?:\/|$)/i;
async function exists(path){try{await lstat(path);return true;}catch(error){if(error.code==='ENOENT')return false;throw error;}}
async function plain(path){
 const parent=dirname(path);if(parent!==path)await plain(parent);
 const info=await lstat(path);if(info.isSymbolicLink())fail('EXPERIMENT_LINK_REJECTED');return info;
}
function childPath(path){
 return isMaterialPath(path)&&!secretName.test(path);
}
function contains(a,b){const r=relative(a,b);return r===''||(!r.startsWith('..')&&!isAbsolute(r));}
async function put(path,bytes){await mkdir(dirname(path),{recursive:true});await writeFile(path,bytes,{flag:'wx'});}
async function copied(from,to,expected){
 if(!(await plain(from)).isFile())fail('EXPERIMENT_FILE_REQUIRED');
 const bytes=await readFile(from);
 if(expected&&(bytes.length!==expected.size||digest(bytes)!==expected.sha256))fail('EXPERIMENT_MATERIAL_CHANGED');
 await put(to,bytes);return {size:bytes.length,sha256:digest(bytes)};
}
async function walk(root,prefix=''){
 const entries=[];
 for(const name of (await readdir(join(root,prefix))).sort()){
  const path=prefix?prefix+'/'+name:name;if(!childPath(path))fail('EXPERIMENT_ASSET_PATH_REJECTED');
  const info=await plain(join(root,path));
  if(info.isDirectory())entries.push(...await walk(root,path));
  else if(info.isFile())entries.push(path);else fail('EXPERIMENT_ASSET_PATH_REJECTED');
 }
 return entries;
}

function gitEnvironment(host){
 const env={};for(const key of ['SystemRoot','WINDIR','PATH','TEMP','TMP'])if(host[key])env[key]=host[key];
 return {...env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_ALLOW_PROTOCOL:'file',GIT_OPTIONAL_LOCKS:'0'};
}

// Manifest hashes identify operator-approved local runtime bytes, not official
// archive provenance. Approval of their origin remains an explicit prerequisite.
export async function inspectExperiment(options,{run=executeExperimentCommand,host=process.env,allowExisting=false}={}){
 const {project,source,runtime,inventory,target,projectCommit}=options;
 if(![project,source,runtime,inventory,target].every(p=>typeof p==='string'&&isAbsolute(p))||!(/^[a-f0-9]{40}$/.test(projectCommit||'')))fail('EXPERIMENT_ARGUMENTS_INVALID');
 const roots=[];
 for(const p of [project,source,runtime]){if(!(await plain(p)).isDirectory())fail('EXPERIMENT_DIRECTORY_REQUIRED');roots.push(await realpath(p));}
 const parent=await realpath(dirname(target));await plain(dirname(target));
 const destination=join(parent,relative(dirname(target),target));
 if(destination===parent||(!allowExisting&&await exists(destination)))fail('EXPERIMENT_TARGET_EXISTS');
 if(allowExisting&&!(await plain(destination)).isDirectory())fail('INSTALL_RECOVERY_BLOCKED');
 for(const root of roots)if(contains(root,destination)||contains(destination,root))fail('EXPERIMENT_ROOTS_OVERLAP');
 if(!(await plain(inventory)).isFile())fail('EXPERIMENT_INVENTORY_REQUIRED');
 const bytes=await readFile(inventory),record=JSON.parse(bytes);
 if(record.schema!==1||record.kind!=='approved-local-runtime'||!Array.isArray(record.files)||record.files.length===0||record.files.length>100000)fail('EXPERIMENT_INVENTORY_INVALID');
 const componentLockBytes=await readFile(join(roots[0],'manifests','runtime-components.windows-x64.json'));
 if(record.componentLockSha256!==digest(componentLockBytes))fail('EXPERIMENT_RUNTIME_LOCK_MISMATCH');
 const componentLock=JSON.parse(componentLockBytes);
 const names=new Set();
 for(const f of record.files){
  if(!childPath(f.path)||!runtimeRoots.has(f.path.split('/')[0])||names.has(f.path.toLowerCase())||!Number.isSafeInteger(f.size)||f.size<0||!(/^[a-f0-9]{64}$/.test(f.sha256||'')))fail('EXPERIMENT_INVENTORY_INVALID');
  names.add(f.path.toLowerCase());
  const path=join(roots[2],f.path);if(!(await plain(path)).isFile())fail('EXPERIMENT_FILE_REQUIRED');
  const data=await readFile(path);if(data.length!==f.size||digest(data)!==f.sha256)fail('EXPERIMENT_MATERIAL_CHANGED');
 }
 for(const p of requiredRuntime)if(!names.has(p.toLowerCase()))fail('EXPERIMENT_RUNTIME_INCOMPLETE');
 const git=join(roots[2],'git','cmd','git.exe'),env=gitEnvironment(host);
 const python=join(roots[2],'python','python.exe');
 const call=async(cwd,args)=>String(await run(git,['-C',cwd,...args],{env,cwd,python})).trim();
 for(const [cwd,commit] of [[roots[0],projectCommit],[roots[1],NATIVE_BASELINE]]){
  if(await call(cwd,['rev-parse','--verify','HEAD'])!==commit)fail('EXPERIMENT_SOURCE_MISMATCH');
  if(await call(cwd,['status','--porcelain=v1','--untracked-files=no']))fail('EXPERIMENT_DIRTY_SOURCE');
  if(await exists(join(cwd,'.env')))fail('EXPERIMENT_SOURCE_ENV_REJECTED');
 }
 // The caller must use the reviewed project's assembler, not a different tree's
 // launcher allowlist or coordination manifest.
 if(await realpath(repository)!==roots[0])fail('EXPERIMENT_ASSEMBLER_SOURCE_MISMATCH');
 return {project:roots[0],source:roots[1],runtime:roots[2],target:destination,projectCommit,record,componentLock,inventorySha256:digest(bytes),git,gitEnv:env};
}

export async function prepareExperiment(options,{apply=false,platform=process.platform,run=executeExperimentCommand,host=process.env,progress=()=>{}}={}){
 if(platform!=='win32')fail('WINDOWS_REQUIRED');
 const proxyUrl=validateInstallerProxy(options.proxyUrl??'');
 if(options.recoveryWork!==undefined&&!apply)fail('INSTALL_RECOVERY_BLOCKED');
 const recovery=options.recoveryWork!==undefined?await claimAssembler(options):null;
 if(options.resume&&!recovery)fail('INSTALL_RECOVERY_RECORD');
 let progressPath=null;
 if(options.progressFile!==undefined){
  if(typeof options.inventory!=='string'||!isAbsolute(options.inventory)||
   options.progressFile!==(recovery?join(recovery.dir,'progress.json'):join(dirname(options.inventory),'assembly-progress.json')))fail('INSTALL_PROGRESS_INVALID');
  await plain(dirname(options.progressFile));
  if(await exists(options.progressFile)||await exists(options.progressFile+'.next')||await exists(options.progressFile+'.events'))fail('INSTALL_PROGRESS_INVALID');
  progressPath=options.progressFile;
 }
 let eventBytes=0;
 const report=event=>{
  if(progressPath){
   const line=JSON.stringify({schema:1,...event})+'\n';
   if(eventBytes+Buffer.byteLength(line)>4*1024*1024)fail('INSTALL_PROGRESS_INVALID');
   appendFileSync(progressPath+'.events',line,{flag:eventBytes===0?'wx':'a'});eventBytes+=Buffer.byteLength(line);
   writeFileSync(progressPath+'.next',line);renameSync(progressPath+'.next',progressPath);
  }
  progress(event);
 };
 const steps=createInstallerSteps(report);
 const entryScope=options.entryScope??'cli-and-dashboard';
 if(!['cli','cli-and-dashboard'].includes(entryScope))fail('EXPERIMENT_ENTRY_SCOPE_INVALID');
 const input=await steps.run('assembly-inspect',()=>inspectExperiment(options,{run,host,allowExisting:recovery?.resume===true}));
 const summary={schema:1,status:'plan-only',entryScope,baseline:NATIVE_BASELINE,projectCommit:input.projectCommit,inventorySha256:input.inventorySha256,release_ready:false,
  effects:['supervised-local-identity-commands','private-scratch-command-receipts',recovery?.resume?'verified-failed-root':'new-root-only',recovery?.resume?'reuse-fixed-source':'local-git-clones','npm-registry-and-lifecycle-scripts','uv-python-dependencies-and-builds',entryScope==='cli'?'workbench-build':'workbench-and-dashboard-builds'],startsHermes:false};
 if(!apply)return summary;
 // mkdir without recursive is the exclusive claim: even an empty existing root
 // is rejected. Never clean up or retry an interrupted root automatically.
 const {root,marker}=await steps.run('assembly-claim',async()=>{
  if(recovery?.resume)return {root:input.target,marker:join(input.target,'logs','diagnostics','p2-install-active.json')};
  await mkdir(input.target);const root=await realpath(input.target);
  const marker=join(root,'logs','diagnostics','p2-install-active.json');
  await put(marker,JSON.stringify({schema:1,kind:'native-experiment-preparation',recovery:'preserve-and-review',release_ready:false}));
  return {root,marker};
 });
 progressPath??=join(root,'logs','diagnostics','native-experiment-progress.json');
 let stage='runtime';
 try{
  const runtime=join(root,'.cache','runtimes','windows-x64');
  if(!recovery?.resume)await steps.run('assembly-runtime',async()=>{
   let count=0;
   for(const f of input.record.files){
    await copied(join(input.runtime,f.path),join(runtime,f.path),f);count++;
    if(count%50===0||count===input.record.files.length)report({step:'assembly-runtime',state:'progress',measurement:{unit:'files',current:count,total:input.record.files.length}});
   }
  });
  const git=join(runtime,'git','cmd','git.exe');
  const python=join(runtime,'python','python.exe');
  const gitCall=async(args)=>steps.run(stage==='source'?'assembly-source':'assembly-source-check',async()=>String(await run(git,args,{env:input.gitEnv,cwd:root,python})).trim());
  const source=join(root,'src','hermes-agent'),project=join(root,'.cache','preparation','project');
  stage='source';
  for(const [from,to,sha] of recovery?.resume?[]:[[input.source,source,NATIVE_BASELINE],[input.project,project,input.projectCommit]]){
   await mkdir(dirname(to),{recursive:true});
   await gitCall(['clone','--no-local','--no-checkout','--',from,to]);
   await gitCall(['-C',to,'checkout','--detach',sha]);
   await gitCall(['-C',to,'remote','remove','origin']);
   if(await gitCall(['-C',to,'rev-parse','HEAD'])!==sha)fail('EXPERIMENT_SOURCE_MISMATCH');
  }
  const env=windowsEnvironment(root,host);
  const profile=join(root,'.cache','preparation','profile'),temp=join(root,'.cache','preparation','tmp');
  await mkdir(profile,{recursive:true});await mkdir(temp,{recursive:true});if(!recovery?.resume)await mkdir(join(root,'data'));
  Object.assign(env,{USERPROFILE:profile,HOME:profile,TEMP:temp,TMP:temp,
   npm_config_cache:join(root,'.cache','npm-cache'),UV_CACHE_DIR:join(root,'.cache','uv-cache'),
   UV_PROJECT_ENVIRONMENT:join(runtime,'venv'),UV_PYTHON_DOWNLOADS:'never',UV_LINK_MODE:'copy',PYTHONDONTWRITEBYTECODE:'1',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'NUL',GIT_TERMINAL_PROMPT:'0'});
  Object.assign(env,dependencyNetworkEnvironment(proxyUrl),{LANG:'C',LC_ALL:'C'});
  // Do not inherit provider keys, pip/npm credentials, personal configs or a
  // host profile. Only the explicitly validated installer proxy is propagated.
  const node=join(runtime,'node','node.exe'),npm=join(runtime,'node','node_modules','npm','bin','npm-cli.js');
  const command=async(file,args,cwd)=>steps.run(stage==='versions'?'assembly-versions':stage,async()=>String(await run(file,args,{cwd,env,python})).trim());
  stage='versions';
  const nodeVersion=await command(node,['--version'],root),npmVersion=await command(node,[npm,'--version'],root);
  const n=/^v(\d+)\.(\d+)\.(\d+)$/.exec(nodeVersion),m=/^(\d+)\.(\d+)\.(\d+)$/.exec(npmVersion);
  if(!n||!(+n[1]===22&&+n[2]>=22||+n[1]===24&&+n[2]>=11||+n[1]>=26)||!m||(+m[1]===11&&+m[2]>=10&&+m[2]<17))fail('EXPERIMENT_NODE_NPM_UNSUPPORTED');
  const pythonVersion=await command(python,['-I','-B','-c','import sys; print(".".join(map(str,sys.version_info[:3])))'],root);
  if(!/^3\.(11|12|13)\.\d+$/.test(pythonVersion))fail('EXPERIMENT_PYTHON_UNSUPPORTED');
  const lockedVersion=id=>input.componentLock.components.find(c=>c.id===id)?.version;
  if(nodeVersion!=='v'+lockedVersion('node')||pythonVersion!==lockedVersion('python')?.split('+')[0])fail('EXPERIMENT_RUNTIME_VERSION_MISMATCH');
  // --no-config also discards the pinned project's exclude-newer policy,
  // invalidating its lock. Use only an explicit projection of that policy;
  // never discover user/machine uv.toml and never relax --locked.
  stage='python-config';
  const uvConfig=join(project,'.portable-uv.toml');
  if(!recovery?.resume){
   const config=await command(python,['-I','-B',fileURLToPath(new URL('./installer-python-config.py',import.meta.url)),join(source,'pyproject.toml')],source);
   await put(uvConfig,config+'\n');
  }
  Object.assign(env,{UV_NO_CONFIG:'false',UV_CONFIG_FILE:uvConfig});
  stage='python-dependencies';
  if(recovery&&!recovery.resume)await checkpointTarget(recovery);
  await command(join(runtime,'uv','uv.exe'),['sync','--locked','--no-dev','--extra','all','--python',python],source);
  const venvPython=join(runtime,'venv','Scripts','python.exe');
  if(!(await plain(venvPython)).isFile())fail('EXPERIMENT_VENV_MISSING');
  stage='python-check';
  await command(join(runtime,'uv','uv.exe'),['pip','check','--python',venvPython],source);
  if(entryScope==='cli-and-dashboard'){
   stage='dashboard-dependencies';
   await command(node,[npm,'ci','--workspace','web','--include-workspace-root'],source);
   stage='dashboard-build';
   await command(node,[npm,'run','build','--workspace','web'],source);
  }
  stage='workbench-dependencies';
  await command(node,[npm,'ci'],join(project,'workbench'));
  stage='workbench-build';
  await command(node,[npm,'run','build'],join(project,'workbench'));
  stage='assembly-source-check';
  for(const [cwd,sha] of [[source,NATIVE_BASELINE],[project,input.projectCommit]]){
   if(await gitCall(['-C',cwd,'rev-parse','HEAD'])!==sha||await gitCall(['-C',cwd,'status','--porcelain=v1','--untracked-files=no']))fail('EXPERIMENT_BUILD_CHANGED_SOURCE');
  }
  stage='payload';
  const {receipt,lockBytes}=await steps.run('assembly-payload',async()=>{
  const tracked=(await gitCall(['-C',project,'ls-files','-z'])).split('\0').filter(Boolean);
  const shell=tracked.filter(p=>p==='launch.bat'||p==='P0-Workbench.bat'||p==='P2-Workbench.bat'||p==='Update-Shell.bat'||p.startsWith('scripts/')||p.startsWith('manifests/'));
  const assets=await walk(join(project,'workbench','dist'));
  if(!assets.includes('index.html'))fail('EXPERIMENT_WORKBENCH_ASSETS_MISSING');
  const payload=[...new Set([...shell,...packageFiles,...assets.map(p=>'workbench/dist/'+p)])];
  const payloadIdentity=[];
  for(const p of payload){
   if(!childPath(p)||p.startsWith('workbench/dist/')&&!allowedPackagePath(p))fail('EXPERIMENT_ASSET_PATH_REJECTED');
   if(p==='manifests/runtime-components.windows-x64.json')continue;
   payloadIdentity.push({path:p,...await copied(join(project,p),join(root,p))});
  }
  for(const p of shellFiles)if(!payload.includes(p))fail('EXPERIMENT_SHELL_INCOMPLETE');
  const release=JSON.parse(await readFile(join(root,'manifests/portable-release.json'),'utf8'));
  if(!validRelease(release)||!payload.includes('Update-Shell.bat'))fail('EXPERIMENT_SHELL_UPDATE_INCOMPLETE');
  for(const path of BOOTSTRAP_PATHS)if(!payload.includes(path))fail('EXPERIMENT_SHELL_UPDATE_INCOMPLETE');
  await put(join(root,'updates/shell-bootstrap.json'),JSON.stringify({schema:1,files:BOOTSTRAP_PATHS.map(path=>({path,sha256:payloadIdentity.find(f=>f.path===path).sha256}))}));
  await put(join(root,'updates/shell-installed.json'),JSON.stringify({schema:1,version:release.version,projectCommit:input.projectCommit,files:payloadIdentity.filter(f=>allowedShellPath(f.path)).map(({path,sha256})=>({path,sha256}))}));
  const dashboard=entryScope==='cli-and-dashboard'?await walk(join(source,'hermes_cli','web_dist')):[];
  if(entryScope==='cli-and-dashboard'&&!dashboard.includes('index.html'))fail('EXPERIMENT_DASHBOARD_ASSETS_MISSING');
  const dashboardIdentity=[];
  for(const p of dashboard){const b=await readFile(join(source,'hermes_cli','web_dist',p));dashboardIdentity.push({path:p,size:b.length,sha256:digest(b)});}
  // Deliberately incompatible with default setup's bootstrap policy. It may not
  // reinstall the default baseline over this experimental root.
  const lock=JSON.parse(await readFile(join(project,'manifests','runtime-components.windows-x64.json'),'utf8'));
  const hermes=lock.components.find(c=>c.id==='hermes-agent');if(!hermes)fail('EXPERIMENT_LOCK_INVALID');
  hermes.version=NATIVE_BASELINE;hermes.version_role='native-experiment';
  hermes.source={type:'git',url:'https://github.com/NousResearch/hermes-agent.git',ref:NATIVE_BASELINE,commit:NATIVE_BASELINE};
  hermes.update_policy={mode:'disabled-for-experiment'};lock.supplemental_python_packages=[];
  lock.experimental_native={schema:1,entryScope,release_ready:false,projectCommit:input.projectCommit,inventorySha256:input.inventorySha256};
  const lockBytes=Buffer.from(JSON.stringify(lock,null,2)+'\n');
  await put(join(root,'manifests','runtime-components.windows-x64.json'),lockBytes);
  stage='receipt';
  const receipt={...summary,status:'assembled-pending-guard',nodeVersion,npmVersion,pythonVersion,componentLockSha256:digest(lockBytes),payload:payloadIdentity,dashboard:dashboardIdentity};
  await steps.run('assembly-receipt',async()=>{
   await put(join(runtime,'portable-location.txt'),root+'\n');
   await put(join(root,'logs','diagnostics','native-experiment-preparation.json'),JSON.stringify(receipt,null,2)+'\n');
  });
  return {receipt,lockBytes};
  });
  // Keep the production interrupted-install guard active until all preparation
  // has succeeded. A final guard check must happen after that marker is removed.
  const {unlink}=await import('node:fs/promises');
  stage='final-guard';
  report({step:'assembly-guard',state:'started'});
  await unlink(marker);
  try{
   await assertPortableEntryGuard(root,join(root,'data'));
   stage='readiness';
   await writeFile(join(root,'logs','diagnostics','native-experiment-preparation.json'),JSON.stringify({...receipt,status:'prepared-not-accepted'},null,2)+'\n');
   await put(join(runtime,'ready.flag'),digest(lockBytes)+'\n');
   report({step:'assembly-guard',state:'completed'});
  }catch(error){
   // Readiness publication may fail after the optimistic receipt was written.
   // Restore the blocker and correct that receipt; do not delete a colliding
   // path, retry, or let a stale success status stand in for ready.flag.
   try{await put(marker,JSON.stringify({schema:1,kind:'native-experiment-preparation',stage,recovery:'preserve-and-review'}));}
   finally{await writeFile(join(root,'logs','diagnostics','native-experiment-preparation.json'),JSON.stringify({...receipt,status:'failed-preserved',stage},null,2)+'\n').catch(()=>{});}
   throw error;
  }
  return {...summary,status:'prepared-not-accepted'};
 }catch(error){
  // Raw subprocess output can contain registry credentials or user paths. Do not
  // echo it or claim rollback. Leave this owned root and its marker for review.
  const commandTreeExited=typeof error?.treeExited==='boolean'?error.treeExited:null;
  const detail=safeInstallerFailure(error,({runtime:'assembly-runtime',source:'assembly-source',versions:'assembly-versions',payload:'assembly-payload',receipt:'assembly-receipt','final-guard':'assembly-guard',readiness:'assembly-guard'})[stage]??stage);
  try{report({...detail,state:'failed'});}catch{}
  await put(recovery?join(recovery.dir,'failure.json'):join(root,'logs','diagnostics','native-experiment-failure.json'),JSON.stringify({schema:2,stage,status:'failed-preserved',...detail,commandTreeExited,release_ready:false})).catch(()=>{});
  throw Object.assign(new Error('EXPERIMENT_PREPARATION_FAILED_'+stage.toUpperCase().replace(/-/g,'_')),{diagnostic:detail,treeExited:commandTreeExited});
 }
}

export async function runExperimentCli(args,{prepare=prepareExperiment,output=console.log,errorOutput=console.error}={}){
 let stage='assembly-config';
 try{
  const [config,mode,...extra]=args;
  if(!config||extra.length||!['--plan','--apply-experimental'].includes(mode))fail('EXPERIMENT_USAGE');
  const options=JSON.parse(await readFile(resolve(config),'utf8'));
  stage='assembly-inspect';
  output(JSON.stringify(await prepare(options,{apply:mode==='--apply-experimental'})));return 0;
 }catch(error){
  const detail=error?.diagnostic;
  const failure=detail?Object.assign(new Error(detail.reason),{step:detail.step,exitCode:detail.exitCode}):error;
  output(JSON.stringify(installerFailureFrame(failure,stage)));
  errorOutput('Native experiment preparation refused or failed. Preserve the preparation directories.');return 1;
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)process.exitCode=await runExperimentCli(process.argv.slice(2));
