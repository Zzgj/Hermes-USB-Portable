// Immutable protocol-1 updater. Never shipped inside a shell update payload.
import {readFile,lstat,realpath,mkdir,open,rename,unlink,rmdir,statfs,readdir} from 'node:fs/promises';
import {join,dirname,isAbsolute,resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {decodeBundle,allowedShellPath,compareVersions,validRelease,validVersion,BASELINE,BOOTSTRAP_PATHS,hash,fail,object} from './shell-update-policy.mjs';
import {inspectShellHost,validHost,rebootProven} from './shell-update-host.mjs';
const execute=promisify(execFile),STATE='updates/shell-installed.json',MARKER='logs/diagnostics/p2-install-active.json';
const START='updates/shell-start.json';
export async function info(path){try{return await lstat(path);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
export async function noLinks(path){const parent=dirname(path);if(parent!==path)await noLinks(parent);const item=await info(path);if(item?.isSymbolicLink())fail('SHELL_LINK_REJECTED');}
export async function readPlain(path,limit=1024*1024){await noLinks(path);const item=await info(path);if(!item?.isFile()||item.size>limit)fail('SHELL_FILE_INVALID');const bytes=await readFile(path);if(bytes.length>limit)fail('SHELL_FILE_INVALID');return bytes;}
export async function rootPath(root){if(!isAbsolute(root)||resolve(root)===dirname(resolve(root)))fail('SHELL_ROOT_INVALID');await noLinks(root);return realpath(root);}
export async function atomicWrite(path,bytes,{mustBeAbsent=false}={}){
 await noLinks(path);await mkdir(dirname(path),{recursive:true});const temporary=path+'.shell-'+randomUUID();
 const file=await open(temporary,'wx',0o600);try{await file.writeFile(bytes);await file.sync();}finally{await file.close();}
 try{await noLinks(path);if(mustBeAbsent&&await info(path))fail('SHELL_RECOVERY_REQUIRED');await rename(temporary,path);}catch(e){await unlink(temporary).catch(()=>{});throw e;}
}
async function exclusive(path,bytes){await noLinks(path);await mkdir(dirname(path),{recursive:true});const file=await open(path,'wx',0o600);try{await file.writeFile(bytes);await file.sync();}finally{await file.close();}}
const LOCK_SCOPES=['.cache/shell-control-lock','data/.p2-manager-lock'];
const rootIdentity=root=>hash(process.platform==='win32'?root.toLowerCase():root);
async function takeLock(root,scope,{inspectHost=inspectShellHost}={}){
 const path=join(root,scope),host=await inspectHost();if(host!==null&&!validHost(host))fail('SHELL_HOST_UNCONFIRMED');
 await noLinks(path);await mkdir(dirname(path),{recursive:true});try{await mkdir(path);}catch(e){if(e.code==='EEXIST')fail('INSTANCE_LOCKED');throw e;}
 const identity=await lstat(path),owner=join(path,'owner.json'),record=Buffer.from(JSON.stringify({schema:2,kind:'shell-lock',scope,rootIdentity:rootIdentity(root),host,pid:process.pid,nonce:randomUUID(),created:new Date().toISOString()}));
 await exclusive(owner,record);
 let releasing;
 const assertOwned=async()=>{const current=await lstat(path);if(current.isSymbolicLink()||identity.dev!==current.dev||identity.ino!==current.ino||!(await readPlain(owner,4096)).equals(record))fail('SHELL_LOCK_CHANGED');return {root,scope};};
 return {assertOwned,release:()=>releasing??(releasing=(async()=>{await assertOwned();await unlink(owner);await rmdir(path);})())};
}
export async function acquireShellSession(root,options){root=await rootPath(root);return takeLock(root,LOCK_SCOPES[0],options);}
export async function acquireLegacyStartup(root,options){root=await rootPath(root);await noLinks(join(root,'data'));if(!(await info(join(root,'data')))?.isDirectory())fail('SHELL_ROOT_INVALID');return takeLock(root,LOCK_SCOPES[1],options);}
export async function recoverShellLocks(root,{inspectHost=inspectShellHost,renameLock=rename}={}){
 root=await rootPath(root);await checkBootstrap(root);const snapshots=[];
 for(const scope of LOCK_SCOPES){
  const path=join(root,scope);await noLinks(path);const identity=await info(path);if(!identity)continue;
  if(!identity.isDirectory()||(await readdir(path)).join(',')!=='owner.json')fail('SHELL_REBOOT_UNCONFIRMED');
  const bytes=await readPlain(join(path,'owner.json'),4096),owner=JSON.parse(bytes);
  if(owner.schema!==2||owner.kind!=='shell-lock'||owner.scope!==scope||owner.rootIdentity!==rootIdentity(root)||typeof owner.nonce!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(owner.nonce)||!rebootProven(owner.host,await inspectHost()))fail('SHELL_REBOOT_UNCONFIRMED');
  snapshots.push({path,identity,bytes,owner});
 }
 // Validate all before moving anything. Retire to a deterministic, nonempty
 // sibling and NEVER delete it. Competing reclaimers cannot replace that audit
 // directory with a newly acquired lock; rename to a nonempty target refuses.
 for(const {path,identity,bytes,owner} of snapshots){
  if(!rebootProven(owner.host,await inspectHost()))fail('SHELL_REBOOT_UNCONFIRMED');
  const current=await lstat(path);await noLinks(path);
  if(current.dev!==identity.dev||current.ino!==identity.ino||!(await readPlain(join(path,'owner.json'),4096)).equals(bytes)||(await readdir(path)).join(',')!=='owner.json')fail('SHELL_LOCK_CHANGED');
  const retired=path+'.retired-'+owner.nonce;if(await info(retired))fail('SHELL_LOCK_CHANGED');
  await renameLock(path,retired);
 }
 return {status:'locks-quarantined',count:snapshots.length};
}
async function checkBootstrap(root){
 const record=JSON.parse(await readPlain(join(root,'updates/shell-bootstrap.json'),16384));
 if(!object(record)||record.schema!==1||!Array.isArray(record.files)||record.files.length!==BOOTSTRAP_PATHS.length)fail('SHELL_BOOTSTRAP_REQUIRED');
 const expected=new Set(BOOTSTRAP_PATHS);
 for(const f of record.files){if(!object(f)||!expected.delete(f.path)||typeof f.sha256!=='string'||!/^[a-f0-9]{64}$/.test(f.sha256)||hash(await readPlain(join(root,f.path)))!==f.sha256)fail('SHELL_BOOTSTRAP_REQUIRED');}
}
async function checkIncomingEntryCoherence(root,bundle,state){
 // A protocol-1 payload cannot replace the bootstrap. Its entry guard must
 // therefore agree with the bootstrap ALREADY installed, not just its source.
 const incoming=new Map(bundle.files.map(f=>[f.path,f.data])),known=new Set(state.files.map(f=>f.path));
 const effective=async path=>{
  if(incoming.has(path))return incoming.get(path);
  if(!known.has(path))fail('SHELL_INCOMPATIBLE');
  return readPlain(join(root,path),128*1024);
 };
 try{
  const bytes=await effective('workbench/scripts/portable-entry-guard.json');
  if(bytes.length>128*1024)fail('SHELL_INCOMPATIBLE');
  const guard=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  const required=new Set(['launch.bat','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1','workbench/scripts/legacy-hermes-entry.mjs']);
  if(!object(guard)||guard.schema!==1||!Array.isArray(guard.files)||guard.files.length!==required.size)fail('SHELL_INCOMPATIBLE');
  for(const entry of guard.files){
   if(!object(entry)||!required.delete(entry.path)||typeof entry.sha256!=='string'||!/^[a-f0-9]{64}$/.test(entry.sha256))fail('SHELL_INCOMPATIBLE');
   const data=BOOTSTRAP_PATHS.includes(entry.path)?await readPlain(join(root,entry.path),128*1024):await effective(entry.path);
   if(data.length>128*1024||hash(Buffer.from(new TextDecoder('utf-8',{fatal:true}).decode(data).replace(/\r\n/g,'\n')))!==entry.sha256)fail('SHELL_INCOMPATIBLE');
  }
 }catch{fail('SHELL_INCOMPATIBLE');}
}
export async function assertShellStartup(root){
 await unblocked(root);await checkBootstrap(root);
 const current=await installedRelease(root),state=parseState(await readPlain(join(root,STATE)));
 if(state.version!==current.version)fail('SHELL_STATE_INVALID');
 // This runs under the immutable entry's lifetime lock, before importing any
 // replaceable module. Never load an unconfirmed mix of installed generations.
 for(const f of state.files)if(hash(await readPlain(join(root,f.path),8*1024*1024))!==f.sha256)fail('SHELL_LOCAL_CHANGES');
}
async function withLocks(root,run,options){
 const session=await acquireShellSession(root,options);let instance;
 try{instance=await acquireLegacyStartup(root,options);return await run();}
 finally{try{await instance?.release();}finally{await session.release();}}
}
export async function installedRelease(root){const release=JSON.parse(await readPlain(join(root,'manifests/portable-release.json'),4096));if(!validRelease(release))fail('SHELL_BOOTSTRAP_REQUIRED');return release;}
async function kernelCommit(root){
 if(process.platform!=='win32')fail('WINDOWS_REQUIRED');
 const git=join(root,'.cache/runtimes/windows-x64/git/cmd/git.exe'),source=join(root,'src/hermes-agent');await noLinks(git);await noLinks(source);
 const env={SystemRoot:process.env.SystemRoot??'C:\\Windows',PATH:dirname(git),GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'NUL',GIT_TERMINAL_PROMPT:'0'};
 const command=async args=>(await execute(git,['--no-optional-locks','-c','core.fsmonitor=false','-C',source,...args],{env,timeout:10000,maxBuffer:1024*1024,windowsHide:true})).stdout.trim();
 if(await command(['status','--porcelain=v1','--untracked-files=no']))fail('SHELL_LOCAL_CHANGES');return command(['rev-parse','HEAD']);
}
function parseState(bytes){
 const state=JSON.parse(bytes);if(!object(state)||state.schema!==1||!validVersion(state.version)||typeof state.projectCommit!=='string'||!/^[a-f0-9]{40}$/.test(state.projectCommit)||!Array.isArray(state.files)||state.files.length<2||state.files.length>4000)fail('SHELL_STATE_INVALID');
 const seen=new Set(),layout=new Map();for(const f of state.files){
  if(!object(f)||!allowedShellPath(f.path)||seen.has(f.path.toLowerCase())||typeof f.sha256!=='string'||!/^[a-f0-9]{64}$/.test(f.sha256))fail('SHELL_STATE_INVALID');seen.add(f.path.toLowerCase());
  const parts=f.path.split('/');for(let n=1;n<=parts.length;n++){const name=parts.slice(0,n).join('/'),identity=name+'|'+(n<parts.length?'dir':'file');if(layout.has(name.toLowerCase())&&layout.get(name.toLowerCase())!==identity)fail('SHELL_STATE_INVALID');layout.set(name.toLowerCase(),identity);}
 }
 if(!state.files.some(f=>f.path==='manifests/portable-release.json')||!state.files.some(f=>f.path==='workbench/dist/index.html'))fail('SHELL_STATE_INVALID');return state;
}
async function unblocked(root){for(const path of [MARKER,'updates/hermes-restore-active.json','data/gateway.pid'])if(await info(join(root,path)))fail('SHELL_RECOVERY_REQUIRED');}
export async function shellUpdateStatus(root){
 root=await rootPath(root);
 if(await info(join(root,MARKER)))return {status:'recovery-required',version:null};
 const stateBytes=await readPlain(join(root,STATE)),state=parseState(stateBytes),release=await installedRelease(root);
 if(state.version!==release.version)fail('SHELL_STATE_INVALID');
 if(!await info(join(root,START))){if(await info(join(root,'updates/shell-last.json')))fail('SHELL_STATE_INVALID');return {status:'baseline',version:state.version};}
 const record=JSON.parse(await readPlain(join(root,START),4096)),last=JSON.parse(await readPlain(join(root,'updates/shell-last.json'),4096));
 if(!object(record)||record.schema!==1||!['awaiting-start','control-ready','confirmed','restored'].includes(record.status)||record.version!==state.version||record.stateSha256!==hash(stateBytes)||typeof record.transaction!=='string'||record.transaction!==last.transaction||last.schema!==2||last.kind!=='shell-update')fail('SHELL_STATE_INVALID');
 return record;
}
export async function recordShellControlReady(root,lease){
 root=await rootPath(root);
 if(typeof lease?.assertOwned!=='function')fail('SHELL_STARTUP_GUARD_REQUIRED');
 const owned=await lease.assertOwned();if(owned.root!==root||owned.scope!==LOCK_SCOPES[0])fail('SHELL_STARTUP_GUARD_REQUIRED');
 await assertShellStartup(root);const record=await shellUpdateStatus(root);
 if(record.status==='baseline'||record.status==='confirmed'||record.status==='restored')return record;
 if(!['awaiting-start','control-ready'].includes(record.status))fail('SHELL_RECOVERY_REQUIRED');
 await lease.assertOwned();const ready={...record,status:'control-ready'};
 await atomicWrite(join(root,START),Buffer.from(JSON.stringify(ready)));return ready;
}
export async function confirmShellUpdate(root,expected){
 root=await rootPath(root);
 return withLocks(root,async()=>{
  await assertShellStartup(root);const record=await shellUpdateStatus(root);
  if(!expected||record.transaction!==expected.transaction||record.stateSha256!==expected.stateSha256||record.version!==expected.version)fail('SHELL_RELEASE_CHANGED');
  if(!['control-ready','confirmed'].includes(record.status))fail('SHELL_START_NOT_CONFIRMED');
  const confirmed={...record,status:'confirmed'};await atomicWrite(join(root,START),Buffer.from(JSON.stringify(confirmed)));return confirmed;
 });
}
export async function applyShellBundle(root,bytes,{inspectKernel=kernelCommit,afterWrite=async()=>{}}={}){
 root=await rootPath(root);const bundle=decodeBundle(bytes);
 return withLocks(root,async()=>{
  await unblocked(root);await checkBootstrap(root);const current=await installedRelease(root);
  if(!['baseline','confirmed','restored'].includes((await shellUpdateStatus(root)).status))fail('SHELL_START_NOT_CONFIRMED');
  if(compareVersions(bundle.version,current.version)<=0||await inspectKernel(root)!==BASELINE)fail('SHELL_INCOMPATIBLE');
  const oldStateBytes=await readPlain(join(root,STATE)),oldState=parseState(oldStateBytes);
  if(oldState.version!==current.version)fail('SHELL_STATE_INVALID');
  const known=new Map(oldState.files.map(f=>[f.path,f.sha256]));
  for(const f of oldState.files)if(hash(await readPlain(join(root,f.path),8*1024*1024))!==f.sha256)fail('SHELL_LOCAL_CHANGES');
  await checkIncomingEntryCoherence(root,bundle,oldState);
  const entries=[];let required=0;
  for(const f of bundle.files){
   const destination=join(root,f.path);await noLinks(destination);const item=await info(destination);
   if(item&&!known.has(f.path))fail('SHELL_LOCAL_CHANGES');
   const previous=item?await readPlain(destination,8*1024*1024):null;
   if(previous&&hash(previous)!==known.get(f.path))fail('SHELL_LOCAL_CHANGES');
   required+=f.data.length+(previous?.length??0);if(required>96*1024*1024)fail('SHELL_BACKUP_TOO_LARGE');entries.push({path:f.path,old:previous?.toString('base64')??null,oldHash:previous===null?null:hash(previous),newHash:f.sha256});
   known.set(f.path,f.sha256);
  }
  const newStateBytes=Buffer.from(JSON.stringify({schema:1,version:bundle.version,projectCommit:bundle.projectCommit,files:[...known].map(([path,sha256])=>({path,sha256}))}));
  parseState(newStateBytes);if(newStateBytes.length>1024*1024)fail('SHELL_STATE_INVALID');
  const space=await statfs(root);if(space.bavail*space.bsize<required*4+128*1024*1024)fail('SHELL_DISK_SPACE');
  const transaction=randomUUID(),backup=join(root,'updates','shell-'+transaction);
  await noLinks(backup);await mkdir(backup,{recursive:true});
  const journal=Buffer.from(JSON.stringify({schema:1,kind:'shell-rollback',transaction,entries,oldState:oldStateBytes.toString('base64'),newState:newStateBytes.toString('base64')}));
  await exclusive(join(backup,'journal.json'),journal);if(!(await readPlain(join(backup,'journal.json'),160*1024*1024)).equals(journal))fail('SHELL_BACKUP_FAILED');
  const marker=Buffer.from(JSON.stringify({schema:2,kind:'shell-update',transaction,journalSha256:hash(journal)}));
  // Both cooperative writer locks are held: expose only a complete synced record.
  await atomicWrite(join(root,MARKER),marker,{mustBeAbsent:true});
  try{
   for(const [index,f] of bundle.files.entries()){
    const old=entries[index],path=join(root,f.path);await noLinks(path);const exists=await info(path);
    if((exists?hash(await readPlain(path,8*1024*1024)):null)!==old.oldHash)fail('SHELL_LOCAL_CHANGES');
    await atomicWrite(path,f.data);if(hash(await readPlain(path,8*1024*1024))!==f.sha256)fail('SHELL_WRITE_FAILED');await afterWrite(f.path);
   }
   if(!(await readPlain(join(root,STATE))).equals(oldStateBytes))fail('SHELL_LOCAL_CHANGES');
   await atomicWrite(join(root,STATE),newStateBytes);
   await atomicWrite(join(root,'updates/shell-last.json'),marker);
   await atomicWrite(join(root,START),Buffer.from(JSON.stringify({schema:1,transaction,status:'awaiting-start',version:bundle.version,stateSha256:hash(newStateBytes)})));
   if(!(await readPlain(join(root,MARKER),4096)).equals(marker))fail('SHELL_RECOVERY_CHANGED');await unlink(join(root,MARKER));
   return {status:'installed-pending-start',version:bundle.version};
  }catch{fail('SHELL_RECOVERY_REQUIRED');}
 });
}
export async function recoverShellUpdate(root,{rollback=false}={}){
 root=await rootPath(root);
 return withLocks(root,async()=>{
  for(const path of ['updates/hermes-restore-active.json','data/gateway.pid'])if(await info(join(root,path)))fail('SHELL_RECOVERY_REQUIRED');
  await checkBootstrap(root);
  const active=await info(join(root,MARKER));if(!active&&!rollback)fail('SHELL_NO_RECOVERY');
  const marker=await readPlain(join(root,active?MARKER:'updates/shell-last.json'),4096),record=JSON.parse(marker);
  if(record.schema!==2||record.kind!=='shell-update'||!/^[a-f0-9-]{36}$/.test(record.transaction)||typeof record.journalSha256!=='string'||!/^[a-f0-9]{64}$/.test(record.journalSha256))fail('SHELL_STATE_INVALID');
  const journalBytes=await readPlain(join(root,'updates','shell-'+record.transaction,'journal.json'),160*1024*1024);
  if(hash(journalBytes)!==record.journalSha256)fail('SHELL_STATE_INVALID');
  const journal=JSON.parse(journalBytes);
  if(journal.schema!==1||journal.kind!=='shell-rollback'||journal.transaction!==record.transaction||!Array.isArray(journal.entries)||journal.entries.length>2000)fail('SHELL_STATE_INVALID');
  const decode=text=>{if(typeof text!=='string')fail('SHELL_STATE_INVALID');const b=Buffer.from(text,'base64');if(b.toString('base64')!==text)fail('SHELL_STATE_INVALID');return b;};
  const previous=decode(journal.oldState),next=decode(journal.newState),before=parseState(previous),after=parseState(next);
  if(previous.length>1024*1024||next.length>1024*1024||compareVersions(after.version,before.version)<=0)fail('SHELL_STATE_INVALID');
  const oldFiles=new Map(before.files.map(f=>[f.path,f.sha256])),newFiles=new Map(after.files.map(f=>[f.path,f.sha256]));
  const seen=new Set(),actions=[];
  for(const e of journal.entries){
   if(!object(e)||!allowedShellPath(e.path)||seen.has(e.path.toLowerCase())||typeof e.newHash!=='string'||!/^[a-f0-9]{64}$/.test(e.newHash)||e.oldHash!==(oldFiles.get(e.path)??null)||e.newHash!==newFiles.get(e.path))fail('SHELL_STATE_INVALID');seen.add(e.path.toLowerCase());
   const old=e.old===null?null:decode(e.old);if((old?.length??0)>8*1024*1024||(old===null?null:hash(old))!==e.oldHash)fail('SHELL_STATE_INVALID');
   actions.push({path:e.path,old,oldHash:e.oldHash,newHash:e.newHash});
  }
  const savedRelease=actions.find(a=>a.path==='manifests/portable-release.json');
  if(!savedRelease?.old||!actions.some(a=>a.path==='workbench/dist/index.html'))fail('SHELL_STATE_INVALID');
  const oldRelease=JSON.parse(savedRelease.old);if(!validRelease(oldRelease)||oldRelease.version!==before.version)fail('SHELL_STATE_INVALID');
  // Every changed/new state entry needs its exact backup action; unchanged files
  // must stay identical. A truncated journal must never clear the blocking marker.
  for(const [path,sha] of newFiles)if(!seen.has(path.toLowerCase())&&oldFiles.get(path)!==sha)fail('SHELL_STATE_INVALID');
  for(const path of oldFiles.keys())if(!newFiles.has(path))fail('SHELL_STATE_INVALID');
  const unchanged=[...oldFiles].filter(([path])=>!seen.has(path.toLowerCase()));
  const checkUnchanged=async()=>{for(const [path,sha] of unchanged)if(hash(await readPlain(join(root,path),8*1024*1024))!==sha)fail('SHELL_RECOVERY_CHANGED');};
  await checkUnchanged();
  actions.push({path:STATE,old:previous,oldHash:hash(previous),newHash:hash(next)});
  const observed=new Map();
  const check=async a=>{await noLinks(join(root,a.path));const item=await info(join(root,a.path));const current=item?hash(await readPlain(join(root,a.path),8*1024*1024)):null;if(current!==a.oldHash&&current!==a.newHash)fail('SHELL_RECOVERY_CHANGED');return current;};
  for(const a of actions)observed.set(a.path,await check(a));
  if(!active)await atomicWrite(join(root,MARKER),marker,{mustBeAbsent:true});
  for(const a of actions){if(await check(a)!==observed.get(a.path))fail('SHELL_RECOVERY_CHANGED');if(observed.get(a.path)===a.oldHash)continue;if(a.old===null)await unlink(join(root,a.path));else await atomicWrite(join(root,a.path),a.old);}
  for(const a of actions)if(await check(a)!==a.oldHash)fail('SHELL_RECOVERY_CHANGED');
  await checkUnchanged();
  await atomicWrite(join(root,'updates/shell-last.json'),marker);
  await atomicWrite(join(root,START),Buffer.from(JSON.stringify({schema:1,transaction:record.transaction,status:'restored',version:before.version,stateSha256:hash(previous)})));
  if(!(await readPlain(join(root,MARKER),4096)).equals(marker))fail('SHELL_RECOVERY_CHANGED');await unlink(join(root,MARKER));
  return {status:'restored',version:parseState(previous).version};
 });
}
