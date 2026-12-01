// External development-only mutation transport. Never load code from the target.
import {spawn} from 'node:child_process';
import {realpath,lstat} from 'node:fs/promises';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createWindowsReaderTransport,validateWindowsReaderPaths} from './shell-migration-windows-transport.mjs';
import {hash} from './shell-update-policy.mjs';
const fail=code=>{throw new Error(code);};
const MAX_FILE=8*1024*1024;
export function migrationIdentity(value){
 if(!value||!['dev','ino','mtimeMs','ctimeMs'].every(k=>typeof value[k]==='string'&&/^-?\d{1,30}$/.test(value[k]))||!Number.isSafeInteger(value.size)||value.size<0||!Number.isSafeInteger(value.nlink)||value.nlink<1||typeof value.directory!=='boolean'||value.reparse!==false)fail('MIGRATION_PROTOCOL_INVALID');
 return value;
}
export function sameMigrationObject(a,b){return !!a&&!!b&&a.dev===b.dev&&a.ino===b.ino;}
export async function openWindowsMigrationWriter(root,{python,workspace,developmentOnly=false}={}){
 if(process.platform!=='win32'||developmentOnly!==true)fail('MIGRATION_DEVELOPMENT_ONLY');
 const host=fileURLToPath(new URL('./shell-migration-windows-writer.py',import.meta.url));
 validateWindowsReaderPaths(root,python,host);
 validateWindowsReaderPaths(workspace,python,host);
 const executable=await realpath(python),hostPath=await realpath(host),node=await realpath(process.execPath);
 for(const p of [executable,node])validateWindowsReaderPaths(root,p,hostPath);
 if((await lstat(python)).isSymbolicLink()||!(await lstat(executable)).isFile()||!(await lstat(hostPath)).isFile())fail('MIGRATION_EXTERNAL_READER_REQUIRED');
 const child=spawn(executable,['-I','-B',hostPath,'--stdio-development-only'],{cwd:dirname(hostPath),env:{SystemRoot:process.env.SystemRoot??'C:\\Windows',PATH:dirname(executable)},stdio:['pipe','pipe','ignore'],windowsHide:true,shell:false});
 const transport=createWindowsReaderTransport(child,{lifetimeMs:600000,maxRequestBytes:12*1024*1024,additionalReasons:['MIGRATION_NATIVE_WRITE_FAILED','MIGRATION_NATIVE_DELETE_FAILED']});
 let rootIdentity;
 try{const result=await transport.request('open',{root,workspace});if(result?.opened!==true||result.filesystem!=='NTFS')fail('MIGRATION_PROTOCOL_INVALID');rootIdentity=migrationIdentity(result.identity);if(!rootIdentity.directory)fail('MIGRATION_PROTOCOL_INVALID');}
 catch(error){transport.abort('MIGRATION_PROTOCOL_INVALID');try{await transport.close();}catch{throw new Error('MIGRATION_CLOSE_UNCONFIRMED',{cause:error});}throw error;}
 const request=async(op,params,decode)=>{
  try{return decode(await transport.request(op,params));}
  catch(error){transport.abort('MIGRATION_PROTOCOL_INVALID');throw error;}
 };
 return {
  rootIdentity,
  stat:path=>request('stat',{path},value=>value===null?null:migrationIdentity(value)),
  read:(path,limit=MAX_FILE)=>{
   if(!Number.isSafeInteger(limit)||limit<0||limit>MAX_FILE)fail('MIGRATION_LIMIT_INVALID');
   return request('read',{path,limit},value=>{
    const identity=migrationIdentity(value?.identity);
    if(identity.directory||identity.nlink!==1||identity.size>limit||typeof value.content!=='string'||value.content.length>Math.ceil(limit/3)*4)fail('MIGRATION_PROTOCOL_INVALID');
    const bytes=Buffer.from(value.content,'base64');if(bytes.length!==identity.size||bytes.toString('base64')!==value.content)fail('MIGRATION_PROTOCOL_INVALID');
    return {bytes,identity};
   });
  },
  lock:(path,expected,identity=null)=>request('lock',{path,expected,identity},migrationIdentity),
  write:(path,bytes)=>{
   if(!Buffer.isBuffer(bytes)||bytes.length>MAX_FILE)fail('MIGRATION_LIMIT_INVALID');
   return request('write',{path,content:bytes.toString('base64')},value=>{
    const identity=migrationIdentity(value?.identity);if(value.sha256!==hash(bytes)||identity.size!==bytes.length)fail('MIGRATION_NATIVE_WRITE_FAILED');return identity;
   });
  },
  delete:path=>request('delete',{path},value=>{if(value?.deleted!==true)fail('MIGRATION_PROTOCOL_INVALID');}),
  releasePayload:()=>request('release',{},value=>{if(value?.released!==true)fail('MIGRATION_CLOSE_UNCONFIRMED');}),
  seal:()=>request('seal',{},value=>{if(value?.targetClosed!==true)fail('MIGRATION_CLOSE_UNCONFIRMED');}),
  close:transport.close,
 };
}
