// Experimental Windows transport. Interpreter/host are trusted EXTERNAL tools;
// never resolve Python from the target installation, PATH or its runtime tree.
import {spawn} from 'node:child_process';
import {realpath,lstat} from 'node:fs/promises';
import {win32,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const fail=code=>{throw new Error(code);};
const reasons=new Set('MIGRATION_CONFINED_READER_UNAVAILABLE MIGRATION_PATH_REJECTED MIGRATION_ROOT_INVALID MIGRATION_LOCAL_VOLUME_REQUIRED MIGRATION_NATIVE_OPEN_FAILED MIGRATION_FILESYSTEM_UNCONFIRMED MIGRATION_FILESYSTEM_UNSUPPORTED MIGRATION_FILE_INVALID MIGRATION_NATIVE_STAT_FAILED MIGRATION_NATIVE_READ_FAILED MIGRATION_CLOSE_FAILED MIGRATION_LINK_REJECTED MIGRATION_READER_CLOSED MIGRATION_LIMIT_INVALID MIGRATION_CHANGED MIGRATION_PROTOCOL_INVALID MIGRATION_LIMIT_EXCEEDED'.split(' '));
const MAX_FILE=8*1024*1024,MAX_FRAME=12*1024*1024;
const diagnosticReasons=new Set([...reasons,'MIGRATION_READER_TIMEOUT','MIGRATION_READER_START_FAILED','MIGRATION_READER_BUSY']);
const reasonFor=error=>diagnosticReasons.has(error?.message)?error.message:'MIGRATION_PROTOCOL_INVALID';
export function validateWindowsReaderPaths(root,python,host){
 const absolute=value=>typeof value==='string'&&value.length<=240&&/^[A-Za-z]:\\[^\\]/.test(value)&&value.slice(3).split('\\').every(p=>p&&p!=='.'&&p!=='..'&&!/[\x00-\x1f<>:"/|?*]/.test(p)&&!/[. ]$/.test(p)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p));
 if(!absolute(root)||!absolute(python)||!absolute(host))fail('MIGRATION_EXTERNAL_READER_REQUIRED');
 const inside=path=>{const rel=win32.relative(root.toLowerCase(),path.toLowerCase());return rel===''||(!rel.startsWith('..\\')&&rel!=='..'&&!win32.isAbsolute(rel));};
 if(inside(python)||inside(host))fail('MIGRATION_EXTERNAL_READER_REQUIRED');
}
// Exported for deterministic transport fault tests; never exposed as HTTP input.
export function createWindowsReaderTransport(child,{timeoutMs=10000,lifetimeMs=120000,closeTimeoutMs=2000,maxRequestBytes=4096,additionalReasons=[]}={}){
 const acceptedReasons=new Set([...reasons,...additionalReasons]);
 let next=0,pending,buffer=Buffer.alloc(0),failure=null,closing,exitResult;
 const exit=new Promise(resolve=>child.once('close',(code,signal)=>{exitResult={code,signal};clearTimeout(lifetime);rejectPending('MIGRATION_READER_CLOSED');resolve(exitResult);}));
 const rejectPending=code=>{if(pending){clearTimeout(pending.timer);const item=pending;pending=undefined;item.reject(new Error(code));}};
 const abort=code=>{failure??=code;rejectPending(failure);try{child.kill();}catch{}};
 const lifetime=setTimeout(()=>abort('MIGRATION_READER_TIMEOUT'),lifetimeMs);lifetime.unref?.();
 child.on('error',()=>abort('MIGRATION_READER_START_FAILED'));
 child.stdin.on('error',()=>abort('MIGRATION_PROTOCOL_INVALID'));
 child.stdout.on('error',()=>abort('MIGRATION_PROTOCOL_INVALID'));
 child.stdout.on('data',chunk=>{
  if(failure)return;
  if(buffer.length+chunk.length>MAX_FRAME){abort('MIGRATION_PROTOCOL_INVALID');return;}
  buffer=Buffer.concat([buffer,chunk]);let index;
  while((index=buffer.indexOf(10))!==-1){
   const line=buffer.subarray(0,index);buffer=buffer.subarray(index+1);
   let value;try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(line));}catch{abort('MIGRATION_PROTOCOL_INVALID');return;}
   if(!pending||!value||value.schema!==1||value.id!==pending.id||typeof value.ok!=='boolean'){abort('MIGRATION_PROTOCOL_INVALID');return;}
   if(!value.ok){abort(acceptedReasons.has(value.reason)?value.reason:'MIGRATION_PROTOCOL_INVALID');return;}
   const item=pending;pending=undefined;clearTimeout(item.timer);item.resolve(value.result);
  }
 });
 const request=(op,params={})=>{
  if(failure)return Promise.reject(new Error(failure));
  if(exitResult||closing&&op!=='close')return Promise.reject(new Error('MIGRATION_READER_CLOSED'));
  if(pending)return Promise.reject(new Error('MIGRATION_READER_BUSY'));
  const id=++next,bytes=Buffer.from(JSON.stringify({schema:1,id,op,...params})+'\n');
  if(id>4096||bytes.length>maxRequestBytes)return Promise.reject(new Error('MIGRATION_PROTOCOL_INVALID'));
  return new Promise((resolve,reject)=>{
   pending={id,resolve,reject,timer:setTimeout(()=>abort('MIGRATION_READER_TIMEOUT'),timeoutMs)};
   try{child.stdin.write(bytes);}catch{abort('MIGRATION_PROTOCOL_INVALID');}
  });
 };
 const waitExit=()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('MIGRATION_CLOSE_UNCONFIRMED')),closeTimeoutMs);exit.then(value=>{clearTimeout(timer);resolve(value);});});
 const close=()=>closing??=(async()=>{
  let graceful=false;
  try{if(!exitResult&&!failure){const reply=await request('close');graceful=reply?.closed===true;}}catch{}
  try{child.stdin.end();}catch{abort('MIGRATION_PROTOCOL_INVALID');}
  try{try{await waitExit();}catch{try{child.kill();}catch{}await waitExit();}}
  finally{clearTimeout(lifetime);}
  if(!graceful||failure||buffer.length||exitResult.code!==0||exitResult.signal!==null)fail('MIGRATION_CLOSE_UNCONFIRMED');
 })();
 return {request,close,abort};
}
function identity(value){
 if(!value||!['dev','ino','mtimeMs','ctimeMs'].every(key=>typeof value[key]==='string'&&/^-?\d{1,30}$/.test(value[key]))||!Number.isSafeInteger(value.size)||value.size<0||!Number.isSafeInteger(value.nlink)||value.nlink<1||typeof value.directory!=='boolean'||value.reparse!==false)fail('MIGRATION_PROTOCOL_INVALID');
 return value;
}
export async function openWindowsMigrationRoot(root,{python,experimental=false}={}){
 if(process.platform!=='win32'||experimental!==true)fail('MIGRATION_CONFINED_READER_UNAVAILABLE');
 const host=fileURLToPath(new URL('./shell-migration-windows-reader.py',import.meta.url));
 validateWindowsReaderPaths(root,python,host);
 const executable=await realpath(python),hostPath=await realpath(host);
 validateWindowsReaderPaths(root,executable,hostPath);
 if((await lstat(python)).isSymbolicLink()||!(await lstat(executable)).isFile()||!(await lstat(hostPath)).isFile())fail('MIGRATION_EXTERNAL_READER_REQUIRED');
 const env={SystemRoot:process.env.SystemRoot??'C:\\Windows',PATH:dirname(executable)};
 const child=spawn(executable,['-I','-B',hostPath,'--stdio'],{cwd:dirname(hostPath),env,stdio:['pipe','pipe','ignore'],windowsHide:true,shell:false});
 return connectWindowsReader(child,root);
}
// Same handshake/decoder used after the real external-host spawn. Test callers
// may supply a counted synthetic child, never an alternative target reader.
export async function connectWindowsReader(child,root,transportOptions){
 const transport=createWindowsReaderTransport(child,transportOptions);
 try{
  const opened=await transport.request('open',{root});if(opened?.opened!==true||opened.filesystem!=='NTFS')fail('MIGRATION_PROTOCOL_INVALID');
 }catch(error){
  const reason=reasonFor(error);transport.abort(reason);
  // A failed open never transfers ownership to the inspector. Report teardown
  // uncertainty here instead of losing it before the inspector can close us.
  // Retain only a fixed category as cause, never raw spawn paths or stderr.
  try{await transport.close();}catch{throw new Error('MIGRATION_CLOSE_UNCONFIRMED',{cause:new Error(reason)});}
  throw new Error(reason);
 }
 const read=async(path,limit)=>{
  if(!Number.isSafeInteger(limit)||limit<0||limit>MAX_FILE)fail('MIGRATION_LIMIT_INVALID');
  try{
   const value=await transport.request('read',{path,limit}),info=identity(value?.identity);
   if(info.directory||info.nlink!==1||info.size>limit||typeof value.content!=='string'||value.content.length>Math.ceil(limit/3)*4)fail('MIGRATION_PROTOCOL_INVALID');
   const bytes=Buffer.from(value.content,'base64');if(bytes.toString('base64')!==value.content||bytes.length!==info.size)fail('MIGRATION_PROTOCOL_INVALID');
   return {bytes,identity:info};
  }catch(error){const reason=reasonFor(error);transport.abort(reason);throw new Error(reason);}
 };
 return {read,stat:async path=>{try{const value=await transport.request('stat',{path});return value===null?null:identity(value);}catch(error){const reason=reasonFor(error);transport.abort(reason);throw new Error(reason);}},close:transport.close};
}
