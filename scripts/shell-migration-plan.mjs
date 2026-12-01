// Pure material/backup validation plus read-only planning. No target execution.
import {randomUUID} from 'node:crypto';
import {decodeMigrationMaterials} from './shell-migration-materials.mjs';
import {decodeBundle,allowedShellPath,BOOTSTRAP_PATHS,hash,object} from './shell-update-policy.mjs';
import {inspectOpenedRoot} from './shell-migration-inspect.mjs';
import {validHost} from './shell-update-host.mjs';
export const MIGRATION_CONTROLS=['data/.p2-manager-lock','.cache/shell-control-lock','logs/diagnostics/p2-install-active.json'];
export const MIGRATION_METADATA=['updates/shell-bootstrap.json','updates/shell-installed.json'];
export const MIGRATION_PLAN_LIMIT=128*1024*1024;
const fail=code=>{throw new Error(code);};
const sha=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const encode=bytes=>bytes.toString('base64');
export const writableMigrationPath=path=>allowedShellPath(path)||BOOTSTRAP_PATHS.includes(path)||MIGRATION_METADATA.includes(path);
export function migrationPayload(bytes,pin){
 const summary=decodeMigrationMaterials(bytes,pin),record=JSON.parse(bytes);
 const shell=decodeBundle(Buffer.from(record.shell.content,'base64'));
 const files=[...shell.files,...record.bootstrap.map(f=>({path:f.path,data:Buffer.from(f.content,'base64'),sha256:f.sha256}))];
 const layout=new Map();
 for(const f of files){
  const parts=f.path.split('/');for(let i=1;i<=parts.length;i++){
   const key=parts.slice(0,i).join('/'),value=key+'|'+(i<parts.length?'dir':'file');
   if(layout.has(key.toLowerCase())&&layout.get(key.toLowerCase())!==value)fail('MIGRATION_PAYLOAD_CONFLICT');layout.set(key.toLowerCase(),value);
  }
 }
 if(new Set(files.map(f=>f.path.toLowerCase())).size!==files.length||files.length>512)fail('MIGRATION_PAYLOAD_CONFLICT');
 return {summary,shell,files};
}
export function targetMigrationFiles(payload,retained){
 const files=payload.files.map(f=>({path:f.path,data:f.data,sha256:hash(f.data)}));
 const inventory=new Map(retained.map(f=>[f.path,f.sha256]));
 for(const f of payload.shell.files)inventory.set(f.path,f.sha256);
 const bootstrap=Buffer.from(JSON.stringify({schema:1,files:files.filter(f=>BOOTSTRAP_PATHS.includes(f.path)).map(({path,sha256})=>({path,sha256}))}));
 const installed=Buffer.from(JSON.stringify({schema:1,version:payload.shell.version,projectCommit:payload.shell.projectCommit,files:[...inventory].map(([path,sha256])=>({path,sha256}))}));
 if(installed.length>1024*1024||bootstrap.length>16384)fail('MIGRATION_PLAN_INVALID');
 for(const [path,data] of [[MIGRATION_METADATA[0],bootstrap],[MIGRATION_METADATA[1],installed]])files.push({path,data,sha256:hash(data)});
 // Retained old assets and new files share one Windows namespace. Validate
 // their combined layout before producing an inventory the startup rejects.
 const layout=new Map(),seen=new Set();
 for(const {path} of [...retained,...files]){
  if(seen.has(path.toLowerCase()))fail('MIGRATION_PAYLOAD_CONFLICT');seen.add(path.toLowerCase());
  const parts=path.split('/');
  for(let i=1;i<=parts.length;i++){
   const name=parts.slice(0,i).join('/'),identity=name+'|'+(i<parts.length?'dir':'file'),key=name.toLowerCase();
   if(layout.has(key)&&layout.get(key)!==identity)fail('MIGRATION_PAYLOAD_CONFLICT');layout.set(key,identity);
  }
 }
 return files;
}
export async function createMigrationPlan(reader,root,host,materialBytes,pin){
 if(!validHost(host))fail('MIGRATION_HOST_UNCONFIRMED');
 const payload=migrationPayload(materialBytes,pin);
 await inspectOpenedRoot(reader);
 const receipt=JSON.parse((await reader.read('logs/diagnostics/native-experiment-preparation.json',2*1024*1024)).bytes);
 if(receipt.payload.length>256||payload.files.length>256)fail('MIGRATION_PLAN_TOO_LARGE');
 const previous=new Map(receipt.payload.map(f=>[f.path,f]));
 const targetPaths=new Set(payload.files.map(f=>f.path));
 const retained=[];
 for(const file of receipt.payload){
  if(!allowedShellPath(file.path)||targetPaths.has(file.path))continue;
  const {bytes}=await reader.read(file.path);
  if(bytes.length!==file.size||hash(bytes)!==file.sha256)fail('MIGRATION_LOCAL_CHANGES');
  retained.push({path:file.path,sha256:file.sha256});
 }
 const targets=targetMigrationFiles(payload,retained),entries=[];let size=0;
 for(const file of targets){
  const exists=await reader.stat(file.path);let old=null,identity=null;
  if(exists){
   const expected=previous.get(file.path);if(!expected)fail('MIGRATION_UNTRACKED_DESTINATION');
   const value=await reader.read(file.path);old=value.bytes;identity=value.identity;
   if(old.length!==expected.size||hash(old)!==expected.sha256)fail('MIGRATION_LOCAL_CHANGES');
  }
  size+=(old?.length??0)+file.data.length;if(size>96*1024*1024)fail('MIGRATION_PLAN_TOO_LARGE');
  entries.push({path:file.path,old:old===null?null:encode(old),oldHash:old===null?null:hash(old),identity,newHash:file.sha256});
 }
 // Reference and receipt are observed again before this plan can create barriers.
 await inspectOpenedRoot(reader);
 return {schema:1,kind:'shell-migration-plan',transaction:randomUUID(),root,rootIdentity:reader.rootIdentity,host,materialsSha256:pin,targetVersion:payload.shell.version,projectCommit:payload.shell.projectCommit,entries,retained,release_ready:false};
}
export function validateMigrationPlan(plan,payload){
 if(!object(plan)||plan.schema!==1||plan.kind!=='shell-migration-plan'||plan.release_ready!==false||typeof plan.root!=='string'||!validHost(plan.host)||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(plan.transaction??'')||!object(plan.rootIdentity)||typeof plan.rootIdentity.dev!=='string'||typeof plan.rootIdentity.ino!=='string'||plan.materialsSha256!==payload.summary.sha256||plan.targetVersion!==payload.shell.version||plan.projectCommit!==payload.shell.projectCommit||!Array.isArray(plan.retained)||plan.retained.length>256||!Array.isArray(plan.entries)||plan.entries.length>258)fail('MIGRATION_PLAN_INVALID');
 const reserved=new Set(payload.files.map(f=>f.path.toLowerCase())),seen=new Set();
 for(const f of plan.retained){
  if(!object(f)||!allowedShellPath(f.path)||!sha(f.sha256)||seen.has(f.path.toLowerCase())||reserved.has(f.path.toLowerCase()))fail('MIGRATION_PLAN_INVALID');seen.add(f.path.toLowerCase());
 }
 const targets=targetMigrationFiles(payload,plan.retained);
 if(plan.entries.length!==targets.length)fail('MIGRATION_PLAN_INVALID');
 let total=0;
 for(let i=0;i<targets.length;i++){
  const entry=plan.entries[i],target=targets[i];
  if(!object(entry)||entry.path!==target.path||entry.newHash!==target.sha256||!writableMigrationPath(entry.path))fail('MIGRATION_PLAN_INVALID');
  if(entry.old===null){if(entry.oldHash!==null||entry.identity!==null)fail('MIGRATION_PLAN_INVALID');}
  else{
   if(typeof entry.old!=='string'||entry.old.length>12*1024*1024||!sha(entry.oldHash)||!object(entry.identity)||typeof entry.identity.dev!=='string'||typeof entry.identity.ino!=='string')fail('MIGRATION_PLAN_INVALID');
   const bytes=Buffer.from(entry.old,'base64');if(bytes.length>8*1024*1024||encode(bytes)!==entry.old||hash(bytes)!==entry.oldHash||bytes.length!==entry.identity.size)fail('MIGRATION_PLAN_INVALID');total+=bytes.length;
  }
  total+=target.data.length;if(total>96*1024*1024)fail('MIGRATION_PLAN_TOO_LARGE');
 }
 return targets;
}
export function migrationControlBytes(plan,planSha256){
 return Buffer.from(JSON.stringify({schema:1,kind:'shell-migration',transaction:plan.transaction,planSha256,rootIdentity:{dev:plan.rootIdentity.dev,ino:plan.rootIdentity.ino},host:plan.host}));
}
