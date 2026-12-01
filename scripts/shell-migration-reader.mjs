// Linux-only descriptor-relative inspection. Windows needs a separate native
// handle-relative reader; never fall back to path-based lstat/open sequences.
import fs from 'node:fs/promises';
import {constants} from 'node:fs';
import {isAbsolute,resolve,dirname} from 'node:path';
const fail=code=>{throw new Error(code);};
const directory=constants.O_RDONLY|constants.O_DIRECTORY|constants.O_NOFOLLOW;
const regular=constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK;
const child=(handle,name)=>`/proc/self/fd/${handle.fd}/${name}`;
const relativeParts=path=>{
 if(typeof path!=='string'||!path.split('/').every(p=>/^[A-Za-z0-9_.-]+$/.test(p)&&p!=='.'&&p!=='..'))fail('MIGRATION_PATH_REJECTED');
 return path.split('/');
};
function safeError(error){
 if(/^MIGRATION_[A-Z_]+$/.test(error?.message??''))return error;
 if(error?.code==='ELOOP'||error?.code==='ENOTDIR')return new Error('MIGRATION_LINK_REJECTED');
 return new Error('MIGRATION_READ_FAILED');
}
async function closeAll(handles){
 let failed=false;
 for(const handle of [...handles].reverse())try{await handle.close();}catch{failed=true;}
 if(failed)fail('MIGRATION_CLOSE_FAILED');
}
export async function openMigrationRoot(input){
 if(process.platform!=='linux'||!constants.O_DIRECTORY||!constants.O_NOFOLLOW)fail('MIGRATION_CONFINED_READER_UNAVAILABLE');
 if(typeof input!=='string'||!isAbsolute(input)||resolve(input)===dirname(resolve(input)))fail('MIGRATION_ROOT_INVALID');
 let root;const rootHandles=[];
 try{
  // Open each root ancestor with NOFOLLOW, including ancestors supplied by the
  // user. Procfs resolves an owned directory descriptor, not a mutable pathname.
  root=await fs.open('/',directory);rootHandles.push(root);
  for(const part of resolve(input).split('/').filter(Boolean)){
   root=await fs.open(child(root,part),directory);rootHandles.push(root);
  }
 }catch(error){await closeAll(rootHandles);throw safeError(error);}
 let closed=false;
 async function withFile(path,run,{missing=false}={}){
  if(closed)fail('MIGRATION_READER_CLOSED');
  const parts=relativeParts(path),handles=[];let parent=root;
  try{
   for(const part of parts.slice(0,-1)){parent=await fs.open(child(parent,part),directory);handles.push(parent);}
   const file=await fs.open(child(parent,parts.at(-1)),regular);handles.push(file);
   return await run(file);
  }catch(error){if(missing&&error.code==='ENOENT')return null;throw safeError(error);}
  finally{await closeAll(handles);}
 }
 return {
  stat:path=>withFile(path,file=>file.stat(),{missing:true}),
  read:(path,limit)=>withFile(path,async file=>{
   const before=await file.stat();
   if(!before.isFile()||before.nlink!==1||before.size>limit)fail('MIGRATION_FILE_INVALID');
   const bytes=Buffer.alloc(before.size+1);let offset=0;
   while(offset<bytes.length){const {bytesRead}=await file.read(bytes,offset,bytes.length-offset,offset);if(!bytesRead)break;offset+=bytesRead;}
   const after=await file.stat();
   if(offset!==before.size||before.dev!==after.dev||before.ino!==after.ino||before.size!==after.size||before.mtimeMs!==after.mtimeMs||before.ctimeMs!==after.ctimeMs)fail('MIGRATION_CHANGED');
   return {bytes:bytes.subarray(0,offset),identity:after};
  }),
  close:async()=>{if(!closed){closed=true;await closeAll(rootHandles);}},
 };
}
