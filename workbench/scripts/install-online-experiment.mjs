// Online first-install coordinator. The release builder supplies reviewed runtimes
// and a fixed source revision; this does not update an existing portable instance.
import {readFile,writeFile,mkdir,mkdtemp,lstat,realpath,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,join,dirname,isAbsolute,relative} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline/promises';
import {executeExperimentCommand,COMMAND_TIMEOUT_MS,ASSEMBLY_TIMEOUT_MS} from './experiment-command.mjs';
import {isMaterialPath as safePath} from './material-path.mjs';
import {validateInstallerProxy,dependencyNetworkEnvironment,withNetworkFallback,createInstallerSteps,safeInstallerFailure,installerSteps,installerReasons,printInstallerEvent,parseFileMeasurement} from './installer-diagnostics.mjs';
import {recoveryBinding,createRecovery,inspectRecovery,claimRecovery,finishRecovery} from './installer-recovery.mjs';


const baseline='28044757aabd34010bd9f5f3e3f82b0906b46241';

const sourceUrl='https://github.com/NousResearch/hermes-agent.git';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const fail=code=>{throw new Error(code);};

// Deliberately self-contained: this installer ships before the project checkout.
// Contract tests keep this independent readback list equal to BOOTSTRAP_PATHS.
export const ONLINE_BOOTSTRAP_PATHS=Object.freeze(['Update-Shell.bat','P2-Workbench.bat','launch.bat','scripts/start-p2-workbench.ps1','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1',...['policy','core','network','service','cli','start','host'].map(name=>'scripts/shell-update-'+name+'.mjs')]);

async function absent(path){try{await lstat(path);return false;}catch(error){if(error.code==='ENOENT')return true;throw error;}}
async function plain(path){const parent=dirname(path);if(parent!==path)await plain(parent);const info=await lstat(path);if(info.isSymbolicLink())fail('ONLINE_LINK_REJECTED');return info;}
async function filesAt(root,prefix=''){
 const files=[];
 for(const name of (await readdir(join(root,prefix))).sort()){
  const path=prefix?prefix+'/'+name:name;if(!safePath(path))fail('ONLINE_PATH_REJECTED');
  const info=await plain(join(root,path));
  if(info.isDirectory())files.push(...await filesAt(root,path));else if(info.isFile())files.push(path);else fail('ONLINE_FILE_REQUIRED');
 }
 return files;
}
function inside(root,path){const r=relative(root,path);return !r||(!r.startsWith('..')&&!isAbsolute(r));}
export function installationEnvironment(work,runtime,host){
 const env={};for(const key of ['SystemRoot','WINDIR','COMSPEC','PATHEXT'])if(typeof host[key]==='string')env[key]=host[key];
 const system=host.SystemRoot||host.WINDIR;if(!system||!isAbsolute(system))fail('ONLINE_SYSTEM_ROOT_REQUIRED');
 Object.assign(env,{USERPROFILE:join(work,'profile'),HOME:join(work,'profile'),TEMP:join(work,'tmp'),TMP:join(work,'tmp'),
  PATH:[join(runtime,'python'),join(runtime,'node'),join(runtime,'uv'),join(runtime,'bin'),join(runtime,'git','cmd'),join(runtime,'git','bin'),join(system,'System32'),system].join(';'),
  PYTHONNOUSERSITE:'1',UV_NO_CONFIG:'1',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'NUL',GIT_TERMINAL_PROMPT:'0',GIT_ALLOW_PROTOCOL:'https:file',
  NPM_CONFIG_USERCONFIG:join(work,'empty-npmrc'),npm_config_cache:join(work,'npm-cache'),UV_CACHE_DIR:join(work,'uv-cache')});
 return env;
}
export async function installOnlineExperiment({packageRoot,target,proxyUrl='',resumeWork=null},{platform=process.platform,host=process.env,run=executeExperimentCommand,progress=()=>{},event=()=>{}}={}){
 const steps=createInstallerSteps(event);
 const {parent,manifest,releaseBytes,release,identities,lockBytes,gitBytes}=await steps.run('package-verify',async()=>{
 validateInstallerProxy(proxyUrl);
 if(resumeWork!==null&&(typeof resumeWork!=='string'||resumeWork.length===0))fail('INSTALL_RECOVERY_RECORD');
 if(platform!=='win32')fail('WINDOWS_REQUIRED');
 if(![packageRoot,target].every(p=>typeof p==='string'&&isAbsolute(p)))fail('ONLINE_ABSOLUTE_PATHS_REQUIRED');
 await plain(packageRoot);packageRoot=await realpath(packageRoot);
 await plain(dirname(target));const parent=await realpath(dirname(target));target=join(parent,relative(dirname(target),target));
 if(target===parent||inside(packageRoot,target)||inside(target,packageRoot)||(!resumeWork&&!await absent(target)))fail('ONLINE_NEW_TARGET_REQUIRED');
 if(resumeWork){
  if(typeof resumeWork!=='string'||!isAbsolute(resumeWork))fail('INSTALL_RECOVERY_RECORD');
  await plain(resumeWork);resumeWork=await realpath(resumeWork);
  if(dirname(resumeWork)!==parent||!/^\.hermes-online-[A-Za-z0-9]+$/.test(relative(parent,resumeWork))||inside(resumeWork,target)||inside(target,resumeWork)||inside(resumeWork,packageRoot)||inside(packageRoot,resumeWork))fail('INSTALL_RECOVERY_IDENTITY');
 }
 const manifest=JSON.parse(await readFile(join(packageRoot,'online-package.json'),'utf8'));
 if(manifest.schema!==1||manifest.kind!=='online-native-experiment'||manifest.projectSource!=='bundled-git'||manifest.baseline!==baseline||manifest.release_ready!==false||
  !/^[a-f0-9]{40}$/.test(manifest.projectCommit||'')||!Array.isArray(manifest.files)||manifest.files.length===0||manifest.files.length>100000)fail('ONLINE_MANIFEST_INVALID');
 const names=new Set();
 let verifiedFiles=0;
 for(const entry of manifest.files){
  if(!safePath(entry.path)||names.has(entry.path.toLowerCase())||!Number.isSafeInteger(entry.size)||entry.size<0||!/^[a-f0-9]{64}$/.test(entry.sha256||''))fail('ONLINE_MANIFEST_INVALID');
  names.add(entry.path.toLowerCase());const file=join(packageRoot,entry.path);
  if(!(await plain(file)).isFile())fail('ONLINE_FILE_REQUIRED');const data=await readFile(file);
  if(data.length!==entry.size||hash(data)!==entry.sha256)fail('ONLINE_PACKAGE_CHANGED');
  verifiedFiles++;if(verifiedFiles%50===0||verifiedFiles===manifest.files.length)event({step:'package-verify',state:'progress',measurement:{unit:'files',current:verifiedFiles,total:manifest.files.length}});
 }
 for(const path of ['runtime/python/python.exe','runtime/node/node.exe','runtime/uv/uv.exe','runtime/bin/rg.exe','archives/portablegit.exe','archives/project.bundle','runtime-components.windows-x64.json','manifests/portable-release.json'])if(!names.has(path))fail('ONLINE_PACKAGE_INCOMPLETE');
 const actual=await filesAt(packageRoot);
 if(actual.length!==manifest.files.length+1||actual.some(p=>p!=='online-package.json'&&!names.has(p.toLowerCase())))fail('ONLINE_UNLISTED_PACKAGE_FILE');
 const releaseBytes=await readFile(join(packageRoot,'manifests','portable-release.json'));
 const release=JSON.parse(releaseBytes);
 if(!release||typeof release!=='object'||Array.isArray(release)||release.schema!==1||release.product!=='Hermes-USB-Portable'||
  typeof release.version!=='string'||!/^bete(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/.test(release.version)||!safePath(release.version)||
  manifest.version!==release.version||release.channel!=='test'||release.hermesCommit!==baseline||release.release_ready!==false||
  release.updateCapability!=='shell-v1'||release.shellProtocol!==1||release.distribution?.kind!=='github-releases'||
  release.distribution?.repository!=='Zzgj/Hermes-USB-Portable'||Object.keys(release.distribution).length!==2)fail('ONLINE_RELEASE_INVALID');
 const identities=new Map(manifest.files.map(f=>[f.path,f]));
 const lockBytes=await readFile(join(packageRoot,'runtime-components.windows-x64.json'));
 const lock=JSON.parse(lockBytes),gitComponent=lock.components?.find(c=>c.id==='portablegit');
 const gitBytes=await readFile(join(packageRoot,'archives','portablegit.exe'));
 if(!gitComponent||hash(gitBytes)!==gitComponent.integrity?.sha256||gitBytes.length!==gitComponent.source?.size_bytes)fail('ONLINE_GIT_ARCHIVE_CHANGED');
 return {parent,manifest,releaseBytes,release,identities,lockBytes,gitBytes};
 });
 // Work is outside the new target. The existing assembler alone claims target.
 // Failed attempts retain their roots; proxy fallback uses a different root.
 const work=resumeWork??await steps.run('workspace-create',()=>mkdtemp(join(parent,'.hermes-online-')));let stage='runtime';
 let receipt=join(work,'online-result.json'),attempt=null,lastDetail=null,assemblyFailureEligible=false;
 const binding=recoveryBinding({target,manifest,packageIdentity:hash(JSON.stringify(manifest))});
 const runtime=join(work,'runtime'),project=join(work,'project'),inventoryPath=join(work,'runtime-inventory.json');
 const env={...installationEnvironment(work,runtime,host),LC_ALL:'C',LANG:'C'},python=join(runtime,'python','python.exe');
 const call=async(step,file,args,cwd=work,timeoutMs=COMMAND_TIMEOUT_MS)=>steps.run(step,async()=>String(await run(file,args,{python,cwd,env:{...env},timeoutMs,scope:step==='assembly'?'assembly':'command',onProgress:p=>event({step,state:'progress',progress:p})},{scratch:join(work,'tmp')})).trim());
 let source,context;
 try{
  if(resumeWork){
   context=await steps.run('recovery-verify',()=>inspectRecovery(work,binding));
   source=join(work,context.source);
  }else{
  await mkdir(runtime);
  await steps.run('runtime-copy',async()=>{
  const paths=await filesAt(join(packageRoot,'runtime'));let copiedFiles=0;
  for(const path of paths){
   const expected=identities.get('runtime/'+path),data=await readFile(join(packageRoot,'runtime',path));
   if(!expected||data.length!==expected.size||hash(data)!==expected.sha256)fail('ONLINE_PACKAGE_CHANGED');
   const destination=join(runtime,path);await mkdir(dirname(destination),{recursive:true});await writeFile(destination,data,{flag:'wx'});
   copiedFiles++;if(copiedFiles%50===0||copiedFiles===paths.length)event({step:'runtime-copy',state:'progress',measurement:{unit:'files',current:copiedFiles,total:paths.length}});
  }
  });
  for(const name of ['profile','tmp'])await mkdir(join(work,name));await writeFile(join(work,'empty-npmrc'),'',{flag:'wx'});

  const gitArchive=join(work,'portablegit.exe');await writeFile(gitArchive,gitBytes,{flag:'wx'});
  progress(stage);await call('runtime-extract',gitArchive,['-y','-o'+join(runtime,'git')]);
  const git=join(runtime,'git','cmd','git.exe');
  for(const path of ['git/cmd/git.exe','git/bin/bash.exe'])if(!(await plain(join(runtime,path))).isFile())fail('ONLINE_GIT_INCOMPLETE');
  // Validate extracted vendor paths before spending time on network acquisition.
  const inventory=[];
  await steps.run('runtime-inventory',async()=>{
   const paths=await filesAt(runtime);
   for(const path of paths){
    if(/(^|\/)(?:\.env(?:\..*)?|\.npmrc|\.gitconfig|auth\.json|credentials?)(?:\/|$)/i.test(path))fail('ONLINE_RUNTIME_PRIVATE_FILE');
    const data=await readFile(join(runtime,path));inventory.push({path,size:data.length,sha256:hash(data)});
    if(inventory.length%50===0||inventory.length===paths.length)event({step:'runtime-inventory',state:'progress',measurement:{unit:'files',current:inventory.length,total:paths.length}});
   }
  });
  stage='source';progress(stage);
  const projectBundle=join(packageRoot,'archives/project.bundle');
  await mkdir(project);await call('project-init',git,['init','--quiet',project]);
  await plain(projectBundle);const bundleBytes=await readFile(projectBundle),expectedBundle=identities.get('archives/project.bundle');
  if(bundleBytes.length!==expectedBundle.size||hash(bundleBytes)!==expectedBundle.sha256)fail('ONLINE_PACKAGE_CHANGED');
  await call('project-bundle',git,['-C',project,'bundle','verify',projectBundle]);
  await call('project-fetch',git,['-C',project,'-c','credential.helper=','fetch','--no-tags',projectBundle,manifest.projectCommit]);
  await call('project-checkout',git,['-C',project,'checkout','--detach','FETCH_HEAD']);
  if(await call('project-identity',git,['-C',project,'rev-parse','HEAD'])!==manifest.projectCommit)fail('ONLINE_SOURCE_MISMATCH');
  source=await withNetworkFallback(proxyUrl,async(mode,proxy)=>{
   // Never reuse the failed fetch's directory or remove its locks/materials.
   const path=join(work,mode==='direct'?'hermes':'hermes-proxy');await mkdir(path);
   await call('kernel-init-'+mode,git,['init','--quiet',path]);
   const config=['-c','credential.helper=','-c','http.proxy='+proxy,'-c','http.sslVerify=true','-c','http.lowSpeedLimit=1','-c','http.lowSpeedTime=60'];
   try{
    await call('kernel-probe-'+mode,git,['-C',path,...config,'ls-remote','--exit-code',sourceUrl,'HEAD'],work,45_000);
    await call('kernel-fetch-'+mode,git,['-C',path,...config,'fetch','--progress','--depth=1','--no-tags',sourceUrl,baseline]);
   }catch(error){error.networkOperation=true;throw error;}
   return path;
  },event);
  await call('kernel-checkout',git,['-C',source,'checkout','--progress','--detach','FETCH_HEAD']);
  if(await call('kernel-identity',git,['-C',source,'rev-parse','HEAD'])!==baseline)fail('ONLINE_SOURCE_MISMATCH');
  await steps.run('source-verify',async()=>{
  if(!lockBytes.equals(await readFile(join(project,'manifests','runtime-components.windows-x64.json'))))fail('ONLINE_COMPONENT_LOCK_MISMATCH');
  const sourceRelease=join(project,'manifests','portable-release.json');await plain(sourceRelease);
  if(!releaseBytes.equals(await readFile(sourceRelease)))fail('ONLINE_RELEASE_SOURCE_MISMATCH');
  });
  await writeFile(inventoryPath,JSON.stringify({schema:1,kind:'approved-local-runtime',componentLockSha256:hash(lockBytes),files:inventory}),{flag:'wx'});
  context=await steps.run('recovery-checkpoint',()=>createRecovery(work,binding,relative(work,source)));
  }
  attempt=await steps.run('recovery-claim',()=>claimRecovery(context,{resume:!!resumeWork}));
  receipt=join(attempt.dir,'online-result.json');
  const config=join(attempt.dir,'assembly.json'),progressFile=join(attempt.dir,'progress.json');
  await writeFile(config,JSON.stringify({project,source,runtime,inventory:inventoryPath,target,projectCommit:manifest.projectCommit,entryScope:'cli-and-dashboard',proxyUrl,progressFile,recoveryWork:work,recoveryAttempt:attempt.number,recoveryBinding:binding,resume:!!resumeWork}),{flag:'wx'});
  Object.assign(env,dependencyNetworkEnvironment(proxyUrl));
  stage='dependencies-and-assets';progress(stage);
  // Nested assembly reports only fixed step/reason fields through an owned file.
  let readProgress=null,eventCount=0;
  const assemblyProgress=()=>readProgress??=(async()=>{
   try{
    const path=progressFile+'.events';const info=await plain(path);
    if(!info.isFile()||info.size>4*1024*1024)return lastDetail;
    const text=await readFile(path,'utf8'),lines=text.slice(0,text.lastIndexOf('\n')+1).split('\n').filter(Boolean);
    for(const line of lines.slice(eventCount)){
    const data=JSON.parse(line);
    if(data.schema!==1||!Object.hasOwn(installerSteps,data.step)||!['started','waiting','completed','failed','progress'].includes(data.state))continue;
    const safe={step:data.step,state:data.state};
    const measurement=parseFileMeasurement(data.measurement);if(measurement)safe.measurement=measurement;
    if(Object.hasOwn(installerReasons,data.reason))safe.reason=data.reason;
    if(Number.isInteger(data.exitCode)&&data.exitCode>=0&&data.exitCode<=0xffffffff)safe.exitCode=data.exitCode;
    if(typeof data.commandTreeExited==='boolean')safe.commandTreeExited=data.commandTreeExited;
    if(Number.isSafeInteger(data.elapsedSeconds)&&data.elapsedSeconds>=0)safe.elapsedSeconds=data.elapsedSeconds;
    event(safe);lastDetail=safe;
    }
    eventCount=lines.length;return lastDetail;
   }catch{return lastDetail;}
  })().finally(()=>{readProgress=null;});
  const monitor=setInterval(()=>{void assemblyProgress();},1000);
  let output;
  try{output=await call('assembly',join(runtime,'node','node.exe'),[join(project,'workbench','scripts','prepare-native-experiment.mjs'),config,'--apply-experimental'],project,ASSEMBLY_TIMEOUT_MS);await assemblyProgress();await assemblyProgress();}
  catch(error){
   assemblyFailureEligible=error.treeExited===true&&Number.isInteger(error.exitCode)&&error.exitCode>0&&!error.message.startsWith('EXPERIMENT_COMMAND_');
   await assemblyProgress();const detail=await assemblyProgress();
   if(detail?.state==='failed'&&detail.reason)throw Object.assign(new Error(detail.reason),{step:detail.step,exitCode:detail.exitCode,treeExited:error.treeExited});throw error;
  }
  finally{clearInterval(monitor);}
  const result=JSON.parse(output);
  if(result.status!=='prepared-not-accepted'||result.baseline!==baseline||result.projectCommit!==manifest.projectCommit||result.entryScope!=='cli-and-dashboard')fail('ONLINE_ASSEMBLY_RESULT_INVALID');
  stage='readback';progress(stage);
  await steps.run('readback',async()=>{
  const installedRelease=join(target,'manifests','portable-release.json');await plain(installedRelease);
  if(!releaseBytes.equals(await readFile(installedRelease)))fail('ONLINE_RELEASE_READBACK_FAILED');
  const bootstrapPaths=ONLINE_BOOTSTRAP_PATHS;
  const bootstrapPath=join(target,'updates/shell-bootstrap.json');await plain(bootstrapPath);
  const bootstrap=JSON.parse(await readFile(bootstrapPath,'utf8'));
  if(bootstrap.schema!==1||!Array.isArray(bootstrap.files)||bootstrap.files.length!==bootstrapPaths.length||new Set(bootstrap.files.map(f=>f.path)).size!==bootstrapPaths.length)fail('ONLINE_UPDATER_READBACK_FAILED');
  for(const path of bootstrapPaths){
   const installed=join(target,path),original=join(project,path);await plain(installed);await plain(original);
   const bytes=await readFile(installed);
   if(!bytes.equals(await readFile(original))||bootstrap.files.find(f=>f.path===path)?.sha256!==hash(bytes))fail('ONLINE_UPDATER_READBACK_FAILED');
  }
  const updaterStatePath=join(target,'updates/shell-installed.json');await plain(updaterStatePath);
  const updaterState=JSON.parse(await readFile(updaterStatePath,'utf8'));
  if(updaterState.schema!==1||updaterState.version!==release.version||updaterState.projectCommit!==manifest.projectCommit||!Array.isArray(updaterState.files)||!updaterState.files.some(f=>f.path==='manifests/portable-release.json'&&f.sha256===hash(releaseBytes)))fail('ONLINE_UPDATER_READBACK_FAILED');
  const finalLockPath=join(target,'manifests','runtime-components.windows-x64.json');await plain(finalLockPath);
  const finalLockBytes=await readFile(finalLockPath),finalLock=JSON.parse(finalLockBytes);
  const readyPath=join(target,'.cache','runtimes','windows-x64','ready.flag');await plain(readyPath);
  const preparationPath=join(target,'logs','diagnostics','native-experiment-preparation.json');await plain(preparationPath);
  const preparation=JSON.parse(await readFile(preparationPath,'utf8'));
  if((await readFile(readyPath,'utf8')).trim()!==hash(finalLockBytes)||preparation.status!=='prepared-not-accepted'||
   preparation.projectCommit!==manifest.projectCommit||preparation.baseline!==baseline||preparation.entryScope!=='cli-and-dashboard'||
   finalLock.experimental_native?.projectCommit!==manifest.projectCommit||finalLock.experimental_native?.release_ready!==false||
   finalLock.experimental_native?.entryScope!=='cli-and-dashboard'||
   !await absent(join(target,'logs','diagnostics','p2-install-active.json')))fail('ONLINE_READBACK_FAILED');
  for(const path of ['P2-Workbench.bat','scripts/start-p2-workbench.ps1','workbench/dist/index.html','src/hermes-agent/hermes_cli/web_dist/index.html'])if(!(await plain(join(target,path))).isFile())fail('ONLINE_READBACK_FAILED');
  });
  await finishRecovery(attempt,{success:true,outerExited:true,innerExited:true});
  await writeFile(receipt,JSON.stringify({schema:1,status:'prepared-not-accepted',version:release.version,projectCommit:manifest.projectCommit,baseline,release_ready:false}),{flag:'wx'});
  progress('prepared-not-accepted');return {status:'prepared-not-accepted',version:release.version,target,work,release_ready:false};
 }catch(error){
  const detail=safeInstallerFailure(error,steps.currentStep);
  let recoveryState='blocked',recoveryReason=null;
  if(attempt)recoveryState=await finishRecovery(attempt,{step:detail.step,outerExited:assemblyFailureEligible&&detail.commandTreeExited===true,innerExited:lastDetail?.state==='failed'&&lastDetail.commandTreeExited===true,onBlocked:reason=>{recoveryReason=reason;}}).catch(()=>{recoveryReason='INSTALL_RECOVERY_RECORD';return 'blocked';});
  if(!resumeWork||attempt)await writeFile(receipt,JSON.stringify({schema:2,status:'failed-preserved',stage,...detail,attempts:error?.attempts??[],recoveryState,recoveryReason,release_ready:false}),{flag:'wx'}).catch(()=>{});
  if(recoveryReason)event({step:'recovery-verify',state:'failed',reason:recoveryReason});
  throw Object.assign(new Error('ONLINE_INSTALL_FAILED_'+stage.toUpperCase().replaceAll('-','_')),{diagnostic:detail,treeExited:detail.commandTreeExited,recoveryState,recoveryReason,work});
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 let prompt;
 try{
  const args=process.argv.slice(2);if(args.length)fail('ONLINE_INTERACTIVE_ONLY');
  if(!process.stdin.isTTY)fail('ONLINE_CONFIRMATION_REQUIRED');
  prompt=createInterface({input:process.stdin,output:process.stdout});
  console.log('ONLINE experimental installation. Downloads dependencies and runs build scripts. No model call. Existing usable instances are not updated.');
  const mode=(await prompt.question('输入 INSTALL 新装，或 RESUME 继续本包已确认失败的依赖安装（不支持旧 bete0.0.6 现场）：')).trim();
  if(!['INSTALL','RESUME'].includes(mode))fail('ONLINE_NOT_CONFIRMED');
  const resumeWork=mode==='RESUME'?(await prompt.question('原 .hermes-online-... 准备目录的绝对路径：')).trim():null;
  const target=(await prompt.question(mode==='RESUME'?'原失败安装目标绝对路径：':'New absolute target directory (must not exist): ')).trim();
  const proxyUrl=validateInstallerProxy((await prompt.question('Clash HTTP/Mixed代理地址（例 http://127.0.0.1:7897；留空仅直连，不含账号密码）：')).trim());
  console.log(proxyUrl?'Git先直连，网络失败且进程退出确认后尝试本次代理；后续Python/npm下载使用该代理。':'未指定代理：全部下载使用直连。');
  if(await prompt.question('Type '+mode+' to authorize this operation: ')!==mode)fail('ONLINE_NOT_CONFIRMED');
  prompt.close();prompt=null;
  const packageRoot=fileURLToPath(new URL('../../',import.meta.url));
  const result=await installOnlineExperiment({packageRoot,target,proxyUrl,resumeWork},{progress:stage=>console.log('Stage: '+stage),event:printInstallerEvent});
  console.log('Prepared, not acceptance-tested. Start P2-Workbench.bat inside the target. Retain the preparation directory until acceptance.');
  console.log('Target: '+result.target);
  console.log('Version: '+result.version);
 }catch(error){const detail=error?.diagnostic??safeInstallerFailure(error);printInstallerEvent({...detail,state:'failed'});console.error('安装已停止。不要覆盖重试、删除锁或准备目录。请保留本次 online-result.json；只回传步骤、错误类别及退出状态，不要提供凭据。');if(error.recoveryState==='resumable'){console.log('本次依赖失败已确认退出，可从同一安装包选择 RESUME；将保留运行时、源码和依赖缓存。');console.log('准备目录：'+error.work);}process.exitCode=1;}
 finally{prompt?.close();}
}
