// Read-only legacy identity inspection. No writer, unlock, runtime command,
// target-module import or claim of quiescence. Run from a trusted external kit.
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {openMigrationRoot} from './shell-migration-reader.mjs';
import {openWindowsMigrationRoot} from './shell-migration-windows-transport.mjs';
const SOURCE='f44dc1d271527eda8c53aa5dbee30444b0cde1e0';
const KERNEL='28044757aabd34010bd9f5f3e3f82b0906b46241';
const REFERENCE_HASH='26201cb176b5bc1e209d3459d8e17d9db2b4e92fd3bea5980acfb415a153a7bb';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const fail=code=>{throw new Error(code);};
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const sha=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);

function same(a,b){return a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&a.ctimeMs===b.ctimeMs;}
function parse(bytes){try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail('MIGRATION_RECORD_INVALID');}}
export async function inspectLegacyShellMigration(input,{experimentalWindowsPython}={}){
 try{
  const reader=experimentalWindowsPython===undefined?await openMigrationRoot(input):await openWindowsMigrationRoot(input,{python:experimentalWindowsPython,experimental:true});
  try{return await inspectOpenedRoot(reader);}finally{await reader.close();}
 }catch(error){fail(/^MIGRATION_[A-Z_]+$/.test(error?.message??'')?error.message:'MIGRATION_INSPECTION_FAILED');}
}
// Internal composition seam for an already confined reader. This observation
// never grants quiescence or write permission, including to maintenance callers.
export async function inspectOpenedRoot(reader){
 const referenceBytes=await readFile(new URL('../manifests/shell-migration-bete001.json',import.meta.url));
 if(hash(referenceBytes)!==REFERENCE_HASH)fail('MIGRATION_REFERENCE_CHANGED');
 const reference=parse(referenceBytes),trusted=new Map(reference.files.map(file=>[file.path,file]));
 let total=0;const observed=new Map();
 async function read(path,limit=8*1024*1024){
  const {bytes,identity}=await reader.read(path,Math.min(limit,64*1024*1024-total));total+=bytes.length;
  observed.set(path,{identity,sha256:hash(bytes)});return bytes;
 }
 const blockers=['data/.p2-manager-lock','data/gateway.pid','.cache/shell-control-lock','logs/diagnostics/p2-install-active.json','updates/hermes-restore-active.json','updates/shell-installed.json','updates/shell-bootstrap.json','updates/shell-start.json'];
 async function checkBlockers(){for(const path of blockers)if(await reader.stat(path))fail('MIGRATION_BLOCKED_STATE');}
 await checkBlockers();
 const receipt=parse(await read('logs/diagnostics/native-experiment-preparation.json',2*1024*1024));
 if(!object(receipt)||receipt.schema!==1||receipt.status!=='prepared-not-accepted'||receipt.projectCommit!==SOURCE||receipt.baseline!==KERNEL||receipt.release_ready!==false||!['cli','cli-and-dashboard'].includes(receipt.entryScope)||!Array.isArray(receipt.payload)||receipt.payload.length>2000||!sha(receipt.componentLockSha256))fail('MIGRATION_RECEIPT_INVALID');
 const seen=new Set();let assetCount=0;
 // Validate EVERY path before following ANY receipt-controlled payload path.
 for(const entry of receipt.payload){
  if(!object(entry)||typeof entry.path!=='string'||seen.has(entry.path.toLowerCase())||!Number.isSafeInteger(entry.size)||entry.size<0||entry.size>8*1024*1024||!sha(entry.sha256))fail('MIGRATION_RECEIPT_INVALID');
  const asset=/^workbench\/dist\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(?:html|js|css|svg|png|woff2)$/.test(entry.path)&&entry.path.split('/').every(p=>p!=='.'&&p!=='..'&&!p.endsWith('.')&&!/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p));
  if(!trusted.has(entry.path)&&!asset)fail('MIGRATION_RECEIPT_PATH_REJECTED');
  if(asset)assetCount++;seen.add(entry.path.toLowerCase());
 }
 if([...trusted.keys()].some(path=>!seen.has(path.toLowerCase()))||!seen.has('workbench/dist/index.html'))fail('MIGRATION_RECEIPT_INCOMPLETE');
 for(const entry of receipt.payload){
  const bytes=await read(entry.path);if(bytes.length!==entry.size||hash(bytes)!==entry.sha256)fail('MIGRATION_LOCAL_CHANGES');
  const known=trusted.get(entry.path);
  if(known){let comparison=bytes;if(known.comparison==='utf8-lf'){try{comparison=Buffer.from(new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r\n/g,'\n'));}catch{fail('MIGRATION_LOCAL_CHANGES');}}
   if(hash(comparison)!==known.sha256)fail('MIGRATION_BASELINE_MISMATCH');}
 }
 const lock=await read('manifests/runtime-components.windows-x64.json',1024*1024);
 if(hash(lock)!==receipt.componentLockSha256)fail('MIGRATION_RUNTIME_RECORD_CHANGED');
 const record=parse(lock);
 if(!object(record)||!object(record.experimental_native)||record.experimental_native.schema!==1||record.experimental_native.projectCommit!==SOURCE||record.experimental_native.release_ready!==false||record.experimental_native.entryScope!==receipt.entryScope)fail('MIGRATION_RUNTIME_RECORD_CHANGED');
 if((await read('.cache/runtimes/windows-x64/ready.flag',256)).toString('utf8').trim()!==hash(lock))fail('MIGRATION_RUNTIME_RECORD_CHANGED');
 await checkBlockers();
 for(const [path,{identity}] of observed){const current=await reader.stat(path);if(!current||!same(identity,current))fail('MIGRATION_CHANGED');}
 // Assets/receipt consistency is not publisher authentication. No absent-lock
 // observation proves that the old idle management service has stopped.
 return {schema:1,status:'legacy-identity-observed-not-authorized',version:'bete0.0.1',projectCommit:SOURCE,referenceSha256:REFERENCE_HASH,staticFiles:trusted.size,assetFiles:assetCount,receiptConsistent:true,assetPublisherAuthenticity:false,kernelAndRuntimeVerified:false,quiescenceVerified:false,canApply:false,release_ready:false,blockingReasons:['MIGRATION_QUIESCENCE_UNPROVEN','MIGRATION_RUNTIME_UNVERIFIED','MIGRATION_WRITER_UNAVAILABLE']};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{const [mode,root,...extra]=process.argv.slice(2);if(mode!=='--inspect'||!root||extra.length&&!(extra.length===2&&extra[0]==='--experimental-windows-reader-python'))fail('MIGRATION_USAGE');console.log(JSON.stringify(await inspectLegacyShellMigration(root,{experimentalWindowsPython:extra[1]})));}
 catch(error){const reason=/^MIGRATION_[A-Z_]+$/.test(error?.message??'')?error.message:'MIGRATION_INSPECTION_FAILED';console.log(JSON.stringify({schema:1,status:'refused',reason,canApply:false,release_ready:false}));process.exitCode=1;}
}
