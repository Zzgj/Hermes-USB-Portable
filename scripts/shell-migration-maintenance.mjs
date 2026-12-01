// Experimental Linux-only maintenance admission barrier. No shell/runtime/user
// payload writer, process enumeration, termination or inference of quiescence.
// Windows deliberately refuses before any target access. No public CLI route.
// Abort closes handles but NEVER removes control records: identity checks and
// name-based unlink cannot atomically establish deletion ownership. Recovery is
// a separate, currently unavailable operation, even when no payload was changed.
import fs from 'node:fs/promises';
import {constants as C} from 'node:fs';
import {isAbsolute} from 'node:path';
import {randomUUID} from 'node:crypto';
import {inspectOpenedRoot} from './shell-migration-inspect.mjs';
const LOCK='data/.p2-manager-lock',MARKER='logs/diagnostics/p2-install-active.json';
const fail=code=>{throw new Error(code);};
const same=(a,b)=>a.dev===b.dev&&a.ino===b.ino;
const unchanged=(a,b)=>same(a,b)&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&a.ctimeMs===b.ctimeMs;
const at=(handle,name)=>`/proc/self/fd/${handle.fd}/${name}`;
const directoryFlags=C.O_RDONLY|C.O_DIRECTORY|C.O_NOFOLLOW;
const fixedError=error=>new Error(/^MIGRATION_[A-Z_]+$/.test(error?.message??'')?error.message:'MIGRATION_MAINTENANCE_FAILED');
async function closeAll(handles){let failed=false;for(const h of [...handles].reverse())try{await h.close();}catch{failed=true;}if(failed)fail('MIGRATION_CLOSE_FAILED');}
function parts(path){if(typeof path!=='string'||path.length>512)fail('MIGRATION_PATH_REJECTED');const names=path.split('/');if(names.some(n=>!n||n==='.'||n==='..'||!/^[A-Za-z0-9_.-]+$/.test(n)))fail('MIGRATION_PATH_REJECTED');return names;}
async function withFile(root,path,closeHandles,fn){
 const names=parts(path),handles=[];let parent=root;
 try{
  for(const name of names.slice(0,-1)){parent=await fs.open(at(parent,name),directoryFlags);handles.push(parent);}
  const file=await fs.open(at(parent,names.at(-1)),C.O_RDONLY|C.O_NOFOLLOW|C.O_NONBLOCK);handles.push(file);return await fn(file);
 }finally{await closeHandles(handles);}
}
function confinedReader(root,closeHandles){
 return {
  stat:async path=>{try{return await withFile(root,path,closeHandles,h=>h.stat());}catch(e){if(e.code==='ENOENT')return null;throw fixedError(e);}},
  read:async(path,limit)=>withFile(root,path,closeHandles,async h=>{
   if(!Number.isSafeInteger(limit)||limit<0||limit>8*1024*1024)fail('MIGRATION_LIMIT_INVALID');
   const before=await h.stat();if(!before.isFile()||before.nlink!==1||before.size>limit)fail('MIGRATION_FILE_INVALID');
   const bytes=Buffer.alloc(before.size+1);let offset=0;
   while(offset<bytes.length){const {bytesRead}=await h.read(bytes,offset,bytes.length-offset,offset);if(!bytesRead)break;offset+=bytesRead;}
   const after=await h.stat();if(offset!==before.size||!unchanged(before,after))fail('MIGRATION_CHANGED');
   return {bytes:bytes.subarray(0,offset),identity:after};
  }),
 };
}
export async function beginLegacyMaintenance(input,{experimental=false}={}){
 if(!experimental||process.platform!=='linux')fail('MIGRATION_MAINTENANCE_UNAVAILABLE');
 if(typeof input!=='string'||!isAbsolute(input)||input==='/'||input.includes('\0')||input.split('/').some(p=>p==='.'||p==='..'))fail('MIGRATION_ROOT_INVALID');
 const held=[],ancestors=[];let touched=false,cleanupUnconfirmed=false;
 // Every close, including transient ancestry/reader handles, contributes to
 // this operation's monotonic evidence. Later successful closes cannot prove
 // an earlier rejected close completed; do not retry a possibly reused fd.
 const closeHandles=async handles=>{
  try{await closeAll(handles);}
  catch(error){cleanupUnconfirmed=true;throw error;}
 };
 try{
  let root=await fs.open('/',directoryFlags);held.push(root);
  for(const name of input.split('/').filter(Boolean)){
   const parent=root;root=await fs.open(at(parent,name),directoryFlags);held.push(root);
   ancestors.push({parent,name,identity:await root.stat()});
  }
  // Pinned descriptors alone still resolve a renamed-away tree. Re-observe
  // every parent/name edge, including the input root, without following links.
  // This is checkpoint evidence, NOT atomic exclusion from concurrent renames.
  const verifyAncestry=async()=>{
   try{
    for(const {parent,name,identity} of ancestors){
     const current=await fs.open(at(parent,name),directoryFlags);
     try{if(!same(await current.stat(),identity))fail('MIGRATION_MAINTENANCE_IDENTITY_CHANGED');}
     finally{await closeHandles([current]);}
    }
   }catch(error){
    if(error?.message==='MIGRATION_CLOSE_FAILED')throw error;
    fail('MIGRATION_MAINTENANCE_IDENTITY_CHANGED');
   }
  };
  const reader=confinedReader(root,closeHandles);
  await inspectOpenedRoot(reader); // No control writes before old identity admission.
  const data=await fs.open(at(root,'data'),directoryFlags);held.push(data);
  const logs=await fs.open(at(root,'logs'),directoryFlags);held.push(logs);
  const diagnostics=await fs.open(at(logs,'diagnostics'),directoryFlags);held.push(diagnostics);
  const verifyParents=async()=>{
   await verifyAncestry();
   for(const [path,handle] of [['data',data],['logs',logs],['logs/diagnostics',diagnostics]]){
    const info=await reader.stat(path);if(!info||!same(info,await handle.stat()))fail('MIGRATION_MAINTENANCE_IDENTITY_CHANGED');
   }
  };
  await verifyParents(); // No control creation after a known path replacement.
  // The fixed legacy manager's mkdir refuses ANY existing directory entry.
  // Use an exclusive regular-file barrier instead of mkdir followed by open:
  // creation returns the very descriptor we write, never an adopted directory.
  // This is a retained migration blocker, NOT a legacy owner/releasable lock.
  const lock=await fs.open(at(data,'.p2-manager-lock'),C.O_WRONLY|C.O_CREAT|C.O_EXCL|C.O_NOFOLLOW,0o600);touched=true;held.push(lock);
  const nonce=randomUUID(),lockBytes=Buffer.from(JSON.stringify({schema:1,kind:'legacy-migration-barrier',nonce,quiescenceVerified:false}));
  await lock.writeFile(lockBytes);await lock.sync();const lockIdentity=await lock.stat();
  const verifyLock=async()=>{
   const value=await reader.read(LOCK,4096);if(!same(value.identity,lockIdentity)||!value.bytes.equals(lockBytes))fail('MIGRATION_MAINTENANCE_IDENTITY_CHANGED');
  };
  await verifyParents();await verifyLock(); // Refuse known replacement before the marker.
  const markerBytes=Buffer.from(JSON.stringify({schema:1,kind:'legacy-migration-maintenance',nonce,phase:'entry-blocked',canApply:false,quiescenceVerified:false}));
  const marker=await fs.open(at(diagnostics,'p2-install-active.json'),C.O_WRONLY|C.O_CREAT|C.O_EXCL|C.O_NOFOLLOW,0o600);held.push(marker);
  await marker.writeFile(markerBytes);await marker.sync();const markerIdentity=await marker.stat();
  let state='held',checking=false,aborting,closeConfirmed=false,barrierEvidence='unverified';
  const verify=async()=>{
   // Include reachability from the caller's input path, not just the pinned root.
   await verifyParents();
   for(const [path,identity,bytes] of [[LOCK,lockIdentity,lockBytes],[MARKER,markerIdentity,markerBytes]]){
    const value=await reader.read(path,4096);if(!same(value.identity,identity)||!value.bytes.equals(bytes))fail('MIGRATION_MAINTENANCE_IDENTITY_CHANGED');
   }
   await verifyAncestry();
  };
  // Ignore ONLY our exact verified control records while reusing the production
  // inspector. They are an entry barrier, never proof that an idle manager exited.
  const inspectionReader={read:reader.read,stat:async path=>{if(path===LOCK||path===MARKER){await verify();return null;}return reader.stat(path);}};
  // Evidence describes the last completed check, not continuous exclusion from
  // arbitrary same-user writers. Failure is latched separately from lifecycle.
  const observation=()=>({schema:1,barrierEvidence,status:barrierEvidence==='verified'?'legacy-entry-blocked-quiescence-unproven':`legacy-entry-barrier-${barrierEvidence}`,canApply:false,writerAvailable:false,quiescenceVerified:false,release_ready:false,blockingReasons:['MIGRATION_QUIESCENCE_UNPROVEN','MIGRATION_WINDOWS_MAINTENANCE_UNAVAILABLE','MIGRATION_WRITER_UNAVAILABLE',...(barrierEvidence==='invalid'?['MIGRATION_MAINTENANCE_INVALID']:[])]});
  const check=async()=>{
   if(state!=='held'||checking)fail('MIGRATION_MAINTENANCE_BUSY');
   if(barrierEvidence==='invalid')fail('MIGRATION_MAINTENANCE_INVALID');
   checking=true;barrierEvidence='checking';
   try{await verify();await inspectOpenedRoot(inspectionReader);await verify();barrierEvidence='verified';return observation();}
   catch(error){barrierEvidence='invalid';throw fixedError(error);}
   finally{checking=false;}
  };
  await check();
  const abort=()=>{
   if(aborting)return aborting;
   if(checking)return Promise.reject(new Error('MIGRATION_MAINTENANCE_BUSY'));
   state='aborting';
   if(barrierEvidence!=='invalid')barrierEvidence='unverified';
   aborting=(async()=>{
    try{
     await verify();await inspectOpenedRoot(inspectionReader);await verify();
     // No delete/rename/rewrite on abort. A replacement after verify must not
     // cause removal of a foreign marker or lock. Keeping records is deliberate,
     // not successful rollback or permission to restart the old installation.
     state='retained';
    }catch(error){state='retained';barrierEvidence='invalid';throw fixedError(error);}
    finally{
     try{await closeHandles(held);if(cleanupUnconfirmed)fail('MIGRATION_CLOSE_FAILED');closeConfirmed=true;}
     catch(error){state='close-unconfirmed';throw fixedError(error);}
    }
   })();return aborting;
  };
  return Object.freeze({check,abort,status:()=>({...observation(),state,closeConfirmed,recoveryRequired:true,...(state==='held'?{}:{status:`legacy-maintenance-${state}`})})});
 }catch(error){
  // Partial control writes stay as a blocking recovery condition. Never guess
  // ownership from absence of a process, nor delete an incomplete/foreign lock.
  try{await closeHandles(held);}catch{fail('MIGRATION_CLOSE_FAILED');}
  if(cleanupUnconfirmed)fail('MIGRATION_CLOSE_FAILED');
  if(touched)fail('MIGRATION_MAINTENANCE_INCOMPLETE');
  throw fixedError(error);
 }
}
