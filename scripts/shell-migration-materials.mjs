// Migration MATERIALS only. No target reads/writes or maintenance authorization.
import {BOOTSTRAP_PATHS,allowedShellPath,compareVersions,decodeBundle,hash,object} from './shell-update-policy.mjs';
import {packageFiles} from '../workbench/scripts/package-policy.mjs';
export const LEGACY_REFERENCE_SHA256='26201cb176b5bc1e209d3459d8e17d9db2b4e92fd3bea5980acfb415a153a7bb';
export const MATERIALS_LIMIT=96*1024*1024;
const fail=code=>{throw new Error(code);};
const encode=bytes=>({size:bytes.length,sha256:hash(bytes),content:bytes.toString('base64')});
function unpack(value,limit){
 if(!object(value)||!Number.isSafeInteger(value.size)||value.size<0||value.size>limit||typeof value.content!=='string'||value.content.length>Math.ceil(limit/3)*4||!/^[a-f0-9]{64}$/.test(value.sha256))fail('MIGRATION_MATERIALS_INVALID');
 const bytes=Buffer.from(value.content,'base64');
 if(bytes.toString('base64')!==value.content||bytes.length!==value.size||hash(bytes)!==value.sha256)fail('MIGRATION_MATERIALS_HASH_MISMATCH');
 return bytes;
}
function validate(reference,shellBytes,bootstrap){
 if(!Buffer.isBuffer(reference)||hash(reference)!==LEGACY_REFERENCE_SHA256)fail('MIGRATION_REFERENCE_CHANGED');
 const shell=decodeBundle(shellBytes);
 if(compareVersions(shell.version,'bete0.0.1')<=0)fail('MIGRATION_TARGET_VERSION_INVALID');
 const required=new Set([...packageFiles.filter(allowedShellPath),'manifests/portable-release.json']);
 for(const file of shell.files){if(!required.delete(file.path)&&!file.path.startsWith('workbench/dist/'))fail('MIGRATION_PAYLOAD_UNEXPECTED');}
 if(required.size)fail('MIGRATION_PAYLOAD_INCOMPLETE');
 if(!Array.isArray(bootstrap)||bootstrap.length!==BOOTSTRAP_PATHS.length)fail('MIGRATION_BOOTSTRAP_INCOMPLETE');
 const expected=new Set(BOOTSTRAP_PATHS),all=new Map(shell.files.map(f=>[f.path,f.data]));
 for(const file of bootstrap){
  if(!object(file)||!expected.delete(file.path)||!Buffer.isBuffer(file.data)||file.data.length>1024*1024)fail('MIGRATION_BOOTSTRAP_INVALID');
  all.set(file.path,file.data);
 }
 // Same LF coherence contract as portable-entry-guard; not a signature.
 const guard=JSON.parse(all.get('workbench/scripts/portable-entry-guard.json'));
 const guarded=new Set(['launch.bat','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1','workbench/scripts/legacy-hermes-entry.mjs']);
 if(guard.schema!==1||!Array.isArray(guard.files)||guard.files.length!==guarded.size)fail('MIGRATION_ENTRY_MISMATCH');
 for(const file of guard.files){
  if(!guarded.delete(file.path)||!all.has(file.path)||hash(Buffer.from(new TextDecoder('utf-8',{fatal:true}).decode(all.get(file.path)).replace(/\r\n/g,'\n')))!==file.sha256)fail('MIGRATION_ENTRY_MISMATCH');
 }
 return shell;
}
export function createMigrationMaterials(reference,shellBytes,bootstrap){
 const shell=validate(reference,shellBytes,bootstrap);
 const record={schema:1,kind:'hermes-shell-migration-materials',fromVersion:'bete0.0.1',targetVersion:shell.version,projectCommit:shell.projectCommit,canApply:false,writerAvailable:false,release_ready:false,legacyReference:encode(reference),shell:encode(shellBytes),bootstrap:bootstrap.map(f=>({path:f.path,...encode(f.data)}))};
 const bytes=Buffer.from(JSON.stringify(record));if(bytes.length>MATERIALS_LIMIT)fail('MIGRATION_MATERIALS_TOO_LARGE');return bytes;
}
export function decodeMigrationMaterials(bytes,trustedSha256){
 if(typeof trustedSha256!=='string'||!/^[a-f0-9]{64}$/.test(trustedSha256))fail('MIGRATION_TRUST_REQUIRED');
 if(!Buffer.isBuffer(bytes)||bytes.length>MATERIALS_LIMIT)fail('MIGRATION_MATERIALS_TOO_LARGE');
 if(hash(bytes)!==trustedSha256)fail('MIGRATION_MATERIALS_HASH_MISMATCH');
 let record;try{record=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail('MIGRATION_MATERIALS_INVALID');}
 if(!object(record)||record.schema!==1||record.kind!=='hermes-shell-migration-materials'||record.fromVersion!=='bete0.0.1'||record.canApply!==false||record.writerAvailable!==false||record.release_ready!==false||!Array.isArray(record.bootstrap)||record.bootstrap.length!==BOOTSTRAP_PATHS.length)fail('MIGRATION_MATERIALS_INVALID');
 const reference=unpack(record.legacyReference,1024*1024),shellBytes=unpack(record.shell,64*1024*1024),bootstrap=record.bootstrap.map(f=>({path:f?.path,data:unpack(f,1024*1024)}));
 const shell=validate(reference,shellBytes,bootstrap);
 if(record.projectCommit!==shell.projectCommit||record.targetVersion!==shell.version)fail('MIGRATION_SOURCE_MISMATCH');
 return {schema:1,kind:record.kind,fromVersion:record.fromVersion,targetVersion:shell.version,projectCommit:shell.projectCommit,sha256:hash(bytes),shellSha256:hash(shellBytes),shellFiles:shell.files.length,bootstrapFiles:bootstrap.length,canApply:false,writerAvailable:false,release_ready:false};
}
