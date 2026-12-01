import {join,isAbsolute} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {installedRelease,rootPath,noLinks,readPlain,atomicWrite,info,shellUpdateStatus} from './shell-update-core.mjs';
import {decodeBundle,MAX_BUNDLE,hash,fail,compareVersions,validVersion,object} from './shell-update-policy.mjs';
import {checkRelease,downloadRelease,recheckRelease} from './shell-update-network.mjs';
const reasons=new Set(['SHELL_BOOTSTRAP_REQUIRED','SHELL_RELEASE_INVALID','SHELL_RELEASE_CHANGED','SHELL_DOWNLOAD_REFUSED','SHELL_DOWNLOAD_TOO_LARGE','SHELL_HASH_MISMATCH','SHELL_BUNDLE_INVALID','SHELL_LINK_REJECTED','SHELL_START_NOT_CONFIRMED']);
const safeReason=error=>reasons.has(error?.message)?error.message:'SHELL_OPERATION_FAILED';
async function readPending(root,current,{allowConsumed=false}={}){
 const record=JSON.parse(await readPlain(join(root,'updates/shell-pending.json'),4096)),c=record?.candidate;
 if(!object(record)||record.schema!==1||!validVersion(record.fromVersion)||!object(c)||Object.keys(c).sort().join(',')!=='assetId,projectCommit,releaseId,sha256,size,version'||!Number.isSafeInteger(c.releaseId)||c.releaseId<1||!Number.isSafeInteger(c.assetId)||c.assetId<1||!validVersion(c.version)||compareVersions(c.version,record.fromVersion)<=0||typeof c.projectCommit!=='string'||!/^[a-f0-9]{40}$/.test(c.projectCommit)||!Number.isSafeInteger(c.size)||c.size<1||c.size>MAX_BUNDLE||typeof c.sha256!=='string'||!/^[a-f0-9]{64}$/.test(c.sha256))fail('SHELL_RELEASE_CHANGED');
 // A receipt left by an already-installed version is historical, not a new
 // update or evidence of failure. Do not delete its cache or recovery bytes.
 if(allowConsumed&&compareVersions(c.version,current)<=0)return null;
 if(record.fromVersion!==current||compareVersions(c.version,current)<=0)fail('SHELL_RELEASE_CHANGED');
 return c;
}
async function readCachedBundle(root,candidate){
 const bytes=await readPlain(join(root,'updates/shell-cache',candidate.sha256+'.json'),MAX_BUNDLE);
 if(hash(bytes)!==candidate.sha256||bytes.length!==candidate.size)fail('SHELL_HASH_MISMATCH');
 const bundle=decodeBundle(bytes);if(bundle.version!==candidate.version||bundle.projectCommit!==candidate.projectCommit)fail('SHELL_RELEASE_CHANGED');
 return {bytes,version:bundle.version};
}
async function stagingAllowed(root){
 if(!['baseline','confirmed','restored'].includes((await shellUpdateStatus(root)).status))fail('SHELL_START_NOT_CONFIRMED');
}
export async function createShellUpdateService(root,{fetcher=fetch}={}){
 root=await rootPath(root);const current=await installedRelease(root);let candidate=null,pending=null,closed=false;
 let value={phase:'idle',currentVersion:current.version,latestVersion:null,reason:null};
 // Restore only local cache consistency, not publisher authenticity. Installation
 // MUST still use loadStagedUpdate's fresh remote metadata/tag authentication.
 try{
  if(await info(join(root,'updates/shell-pending.json'))){
   const cached=await readPending(root,current.version,{allowConsumed:true});
   if(cached){await readCachedBundle(root,cached);value={...value,phase:'staged',latestVersion:cached.version};}
  }
 }catch(error){value={...value,phase:'failed',reason:safeReason(error)};}
 const status=()=>({...value});
 const installation=async()=>{
  if(closed)fail('SHELL_BUSY');
  try{const result=await shellUpdateStatus(root);return {status:result.status,version:result.version??null};}
  catch{return {status:'unknown',version:null};}
 };
 const perform=async action=>{
  if(closed||pending)fail('SHELL_BUSY');const controller=new AbortController();pending=controller;
  try{
   const now=await installedRelease(root);if(now.version!==current.version)fail('SHELL_RELEASE_CHANGED');
   if(action==='check'){
    value={...value,phase:'checking',reason:null};candidate=await checkRelease(current.version,{fetcher,signal:controller.signal});
    if(closed||controller.signal.aborted)fail('SHELL_DOWNLOAD_REFUSED');
    value={...value,phase:candidate?'available':'no-release',latestVersion:candidate?.version??null};
   }else if(action==='stage'){
    if(!candidate||value.phase!=='available')fail('SHELL_RELEASE_INVALID');await stagingAllowed(root);value={...value,phase:'staging',reason:null};
    const bytes=await downloadRelease(candidate,current.version,{fetcher,signal:controller.signal});const bundle=decodeBundle(bytes);
    if(bundle.version!==candidate.version||bundle.projectCommit!==candidate.projectCommit)fail('SHELL_RELEASE_CHANGED');
    if(closed||controller.signal.aborted||(await installedRelease(root)).version!==current.version)fail('SHELL_RELEASE_CHANGED');
    await stagingAllowed(root);
    const directory=join(root,'updates/shell-cache');await noLinks(directory);await mkdir(directory,{recursive:true});
    await atomicWrite(join(directory,candidate.sha256+'.json'),bytes);
    await atomicWrite(join(root,'updates/shell-pending.json'),Buffer.from(JSON.stringify({schema:1,fromVersion:current.version,candidate})));
    value={...value,phase:'staged'};
   }else fail('SHELL_RELEASE_INVALID');
  }catch(error){value={...value,phase:'failed',reason:safeReason(error)};}
  finally{pending=null;}
  return status();
 };
 return {status,installation,check:()=>perform('check'),stage:()=>perform('stage'),close:()=>{closed=true;pending?.abort();}};
}
export async function loadStagedUpdate(root,{fetcher=fetch}={}){
 root=await rootPath(root);const release=await installedRelease(root),candidate=await readPending(root,release.version);
 // A staged receipt is not a signature: re-authenticate its metadata at the
 // fixed GitHub repository before applying. Offline application fails closed.
 await recheckRelease(candidate,release.version,{fetcher});
 return readCachedBundle(root,candidate);
}

// Offline trust is an explicit operator pin from an independently authenticated
// publisher channel, NEVER a digest read from the imported bundle or sidecar.
// This function reads only; the same locked transaction performs installation.
export async function loadOfflineUpdate(root,path,trustedSha256){
 if(typeof path!=='string'||!isAbsolute(path)||typeof trustedSha256!=='string'||!/^[a-f0-9]{64}$/.test(trustedSha256))fail('SHELL_OFFLINE_TRUST_REQUIRED');
 root=await rootPath(root);const current=await installedRelease(root);
 const bytes=await readPlain(path,MAX_BUNDLE);
 if(hash(bytes)!==trustedSha256)fail('SHELL_HASH_MISMATCH');
 const bundle=decodeBundle(bytes);
 if(compareVersions(bundle.version,current.version)<=0)fail('SHELL_INCOMPATIBLE');
 return {bytes,version:bundle.version};
}
