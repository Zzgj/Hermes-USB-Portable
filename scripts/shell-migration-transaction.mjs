// External, development-only bridge from bete0.0.1 to shell-v1.
// No target modules, runtime discovery, PID-based killing or model calls.
import {mkdir,realpath} from 'node:fs/promises';
import {join,dirname,isAbsolute,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readPlain,atomicWrite,noLinks,info} from './shell-update-core.mjs';
import {hash,object} from './shell-update-policy.mjs';
import {MATERIALS_LIMIT} from './shell-migration-materials.mjs';
import {inspectShellHost,rebootProven} from './shell-update-host.mjs';
import {openWindowsMigrationWriter,sameMigrationObject,migrationIdentity} from './shell-migration-writer-transport.mjs';
import {MIGRATION_CONTROLS,MIGRATION_PLAN_LIMIT,createMigrationPlan,migrationPayload,validateMigrationPlan,migrationControlBytes} from './shell-migration-plan.mjs';
const fail=code=>{throw new Error(code);};
const json=bytes=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
const serialize=value=>Buffer.from(JSON.stringify(value));
const inside=(parent,path)=>{const rel=relative(parent.toLowerCase(),path.toLowerCase());return rel===''||(!rel.startsWith('..\\')&&!rel.startsWith('../')&&rel!=='..'&&!isAbsolute(rel));};
const phases=new Set(['preparing','prepared','claiming','writing','restoring','releasing','complete','restored']);
const intentPhases={
 'create-control':['preparing'],
 'create-payload':['claiming','writing'],
 'write-payload':['writing'],
 'restore-payload':['restoring'],
 'delete-control':['releasing'],
};
async function environment(root,workspace,options){
 if(process.platform!=='win32'||options.developmentOnly!==true)fail('MIGRATION_DEVELOPMENT_ONLY');
 if(![root,workspace,options.python].every(p=>typeof p==='string'&&/^[A-Za-z]:\\[^\\]/.test(p)))fail('MIGRATION_ARGUMENTS_INVALID');
 await noLinks(root);root=await realpath(root);
 await noLinks(workspace);const parent=await realpath(dirname(workspace));workspace=join(parent,workspace.slice(dirname(workspace).length+1));
 if(inside(root,workspace)||inside(workspace,root))fail('MIGRATION_EXTERNAL_BACKUP_REQUIRED');
 const tool=await realpath(dirname(fileURLToPath(import.meta.url))),node=await realpath(process.execPath),python=await realpath(options.python);
 if([tool,node,python].some(p=>inside(root,p)))fail('MIGRATION_EXTERNAL_READER_REQUIRED');
 return {root,workspace};
}
async function save(workspace,state){await atomicWrite(join(workspace,'state.json'),serialize(state));}
function validateState(state,plan,pin){
 if(!object(state)||state.schema!==2||state.kind!=='shell-migration-state'||state.transaction!==plan.transaction||state.planSha256!==pin||!phases.has(state.phase)||!object(state.controls)||!object(state.files)||!Array.isArray(state.releasedControls))fail('MIGRATION_JOURNAL_INVALID');
 const files=new Set(plan.entries.map(e=>e.path));
 const fileIdentity=id=>{migrationIdentity(id);if(id.directory||id.nlink!==1)fail('MIGRATION_JOURNAL_INVALID');};
 for(const [path,id] of Object.entries(state.files)){if(!files.has(path))fail('MIGRATION_JOURNAL_INVALID');fileIdentity(id);}
 for(const [path,id] of Object.entries(state.controls)){if(!MIGRATION_CONTROLS.includes(path))fail('MIGRATION_JOURNAL_INVALID');fileIdentity(id);}
 const releasing=['releasing','complete','restored'].includes(state.phase);
 if(releasing&&!['complete','restored'].includes(state.outcome))fail('MIGRATION_JOURNAL_INVALID');
 if(!releasing&&(state.releasedControls.length||state.outcome!==undefined))fail('MIGRATION_JOURNAL_INVALID');
 if(state.releasedControls.length>MIGRATION_CONTROLS.length||state.releasedControls.some((path,i)=>path!==MIGRATION_CONTROLS[i]||!Object.hasOwn(state.controls,path)))fail('MIGRATION_JOURNAL_INVALID');
 if(state.phase!=='preparing'&&MIGRATION_CONTROLS.some(path=>!Object.hasOwn(state.controls,path)))fail('MIGRATION_JOURNAL_INVALID');
 if(state.intent!==null){
  const intent=state.intent;
  if(!object(intent)||Object.keys(intent).length!==2||!Object.hasOwn(intentPhases,intent.kind)||!intentPhases[intent.kind].includes(state.phase))fail('MIGRATION_JOURNAL_INVALID');
  if(intent.kind.endsWith('-control')){
   if(!MIGRATION_CONTROLS.includes(intent.path))fail('MIGRATION_JOURNAL_INVALID');
   if(intent.kind==='delete-control'&&intent.path!==MIGRATION_CONTROLS[state.releasedControls.length])fail('MIGRATION_JOURNAL_INVALID');
  }else if(!files.has(intent.path)||((intent.kind==='write-payload'||intent.kind==='restore-payload')&&!Object.hasOwn(state.files,intent.path)))fail('MIGRATION_JOURNAL_INVALID');
 }
 if(['complete','restored'].includes(state.phase)&&(state.outcome!==state.phase||state.intent!==null||state.releasedControls.length!==MIGRATION_CONTROLS.length))fail('MIGRATION_JOURNAL_INVALID');
 return state;
}
async function load(workspace){
 const planBytes=await readPlain(join(workspace,'plan.json'),MIGRATION_PLAN_LIMIT),plan=json(planBytes),pin=hash(planBytes);
 const material=await readPlain(join(workspace,'materials.json'),MATERIALS_LIMIT),payload=migrationPayload(material,plan.materialsSha256),targets=validateMigrationPlan(plan,payload);
 const state=validateState(json(await readPlain(join(workspace,'state.json'),1024*1024)),plan,pin);
 return {plan,pin,targets,state,control:migrationControlBytes(plan,pin)};
}
async function session(root,options,run){
 const writer=await openWindowsMigrationWriter(root,options);let result,error;
 try{result=await run(writer);}catch(e){error=e;}
 try{await writer.close();}catch(e){throw new Error('MIGRATION_CLOSE_UNCONFIRMED',{cause:error??e});}
 if(error)throw error;return result;
}
async function guards(writer){
 for(const path of ['data/gateway.pid','updates/hermes-restore-active.json','updates/shell-start.json','updates/shell-last.json'])if(await writer.stat(path))fail('MIGRATION_BLOCKED_STATE');
}
async function retainCheck(writer,plan,{lock=false}={}){
 for(const f of plan.retained){
  const {bytes,identity}=await writer.read(f.path);if(hash(bytes)!==f.sha256)fail('MIGRATION_LOCAL_CHANGES');
  if(lock)await writer.lock(f.path,f.sha256,identity);
 }
}
async function createControl(writer,path,record,workspace,state){
 state.intent={kind:'create-control',path};await save(workspace,state);
 const id=await writer.lock(path,null);
 state.controls[path]=id;await save(workspace,state); // BEFORE writing any control bytes.
 await writer.write(path,record);state.intent=null;await save(workspace,state);
}
async function takeControls(writer,record,workspace,state,{repairPreparation=false,releasing=false}={}){
 for(const path of MIGRATION_CONTROLS){
  const observed=await writer.stat(path),owned=state.controls[path];
  if(!observed){
   if(releasing){
    if(state.releasedControls.includes(path))continue;
    if(state.intent?.kind!=='delete-control'||state.intent.path!==path)fail('MIGRATION_CONTROL_CHANGED');
    // Resume an interrupted deletion only for its durably recorded next control.
    state.releasedControls.push(path);state.intent=null;await save(workspace,state);continue;
   }
   if(owned)fail('MIGRATION_CONTROL_CHANGED');
   if(!repairPreparation)fail('MIGRATION_PREPARATION_INCOMPLETE');
   await createControl(writer,path,record,workspace,state);continue;
  }
  if(state.releasedControls.includes(path))fail('MIGRATION_CONTROL_CHANGED');
  // Creation without a durably recorded returned identity is ambiguous. Never
  // infer ownership from an empty file/name/age or remove it automatically.
  if(!owned||!sameMigrationObject(observed,owned))fail('MIGRATION_CONTROL_CHANGED');
  const current=await writer.read(path,4096);
  const interrupted=repairPreparation&&state.intent?.kind==='create-control'&&state.intent.path===path;
  if(!current.bytes.equals(record)&&!interrupted)fail('MIGRATION_CONTROL_CHANGED');
  await writer.lock(path,hash(current.bytes),owned);
  if(interrupted){await writer.write(path,record);state.intent=null;await save(workspace,state);}
 }
}
async function verifyOutcome(writer,plan,targets,outcome){
 for(let i=0;i<targets.length;i++){
  const expected=outcome==='complete'?targets[i].sha256:plan.entries[i].oldHash,path=targets[i].path;
  const present=await writer.stat(path);
  if(expected===null){if(present)fail('MIGRATION_RECOVERY_CHANGED');}
  else if(!present||hash((await writer.read(path)).bytes)!==expected)fail('MIGRATION_RECOVERY_CHANGED');
 }
 await retainCheck(writer,plan);
}
async function releaseControls(writer,record,workspace,state){
 // Only called after complete outcome verification and successful payload close.
 // The marker is LAST: neither old nor new entry may start during partial release.
 for(const path of MIGRATION_CONTROLS){
  if(state.releasedControls.includes(path))continue;
  if(!await writer.stat(path))fail('MIGRATION_CONTROL_CHANGED');
  if(!(await writer.read(path,4096)).bytes.equals(record))fail('MIGRATION_CONTROL_CHANGED');
  state.intent={kind:'delete-control',path};await save(workspace,state);
  await writer.delete(path);state.releasedControls.push(path);state.intent=null;await save(workspace,state);
 }
}
export async function prepareLegacyShellMigration(root,workspace,materials,pin,options={}){
 ({root,workspace}=await environment(root,workspace,options));
 if(await info(workspace))fail('MIGRATION_BACKUP_EXISTS');
 if(typeof materials!=='string'||!isAbsolute(materials)||inside(root,await realpath(materials)))fail('MIGRATION_EXTERNAL_MATERIALS_REQUIRED');
 const bytes=await readPlain(materials,MATERIALS_LIMIT);migrationPayload(bytes,pin);
 await mkdir(workspace);
 return session(root,{...options,workspace},async writer=>{
  const host=await inspectShellHost();
  if(!host||host.uptimeSeconds<120)fail('MIGRATION_PREPARE_UPTIME_TOO_SHORT');
  const plan=await createMigrationPlan(writer,root,host,bytes,pin),planBytes=serialize(plan);
  if(planBytes.length>MIGRATION_PLAN_LIMIT)fail('MIGRATION_PLAN_TOO_LARGE');
  const planSha256=hash(planBytes),record=migrationControlBytes(plan,planSha256);
  const state={schema:2,kind:'shell-migration-state',transaction:plan.transaction,planSha256,phase:'preparing',controls:{},files:{},releasedControls:[],intent:null};
  // Complete external backups precede the FIRST target control write.
  await atomicWrite(join(workspace,'materials.json'),bytes,{mustBeAbsent:true});
  await atomicWrite(join(workspace,'plan.json'),planBytes,{mustBeAbsent:true});
  await save(workspace,state);
  // Verify the persisted recovery inputs with the same decoder used after a
  // restart, before creating even the first target startup barrier.
  const saved=await load(workspace);
  if(saved.pin!==planSha256||JSON.stringify(saved.state)!==JSON.stringify(state))fail('MIGRATION_JOURNAL_CHANGED');
  for(const path of MIGRATION_CONTROLS)await createControl(writer,path,record,workspace,state);
  state.phase='prepared';await save(workspace,state);
  return {status:'prepared-restart-required',transaction:plan.transaction,targetVersion:plan.targetVersion,canApply:false,release_ready:false};
 });
}
async function continueMigration(workspace,options={},restore){
 // Load only the explicitly supplied external journal. It is trusted local
 // recovery state, NOT an importable backup downloaded from another party.
 if(process.platform!=='win32'||options.developmentOnly!==true)fail('MIGRATION_DEVELOPMENT_ONLY');
 if(typeof workspace!=='string'||!isAbsolute(workspace))fail('MIGRATION_ARGUMENTS_INVALID');
 const preliminary=await load(workspace),env=await environment(preliminary.plan.root,workspace,options);
 workspace=env.workspace;
 const {plan,pin,targets,state,control}=await load(workspace);
 if(plan.root!==env.root||pin!==preliminary.pin)fail('MIGRATION_JOURNAL_CHANGED');
 if(['complete','restored'].includes(state.phase))fail('MIGRATION_ALREADY_FINISHED');
 if(!rebootProven(plan.host,await inspectShellHost()))fail('MIGRATION_REBOOT_UNCONFIRMED');
 if(!restore&&state.phase==='preparing')fail('MIGRATION_PREPARATION_INCOMPLETE');
 if(!restore&&state.phase==='restoring')fail('MIGRATION_RESTORE_REQUIRED');
 const outcome=state.phase==='releasing'?state.outcome:restore?'restored':'complete';
 if(state.phase==='releasing'&&restore&&outcome!=='restored')fail('MIGRATION_FINISH_REQUIRED');
 if(state.phase==='releasing'&&!restore&&outcome==='restored')fail('MIGRATION_RESTORE_REQUIRED');
 const result=await session(env.root,{...options,workspace},async writer=>{
  if(!sameMigrationObject(writer.rootIdentity,plan.rootIdentity))fail('MIGRATION_ROOT_CHANGED');
  const lockedState=json(await readPlain(join(workspace,'state.json'),1024*1024));
  if(JSON.stringify(lockedState)!==JSON.stringify(state))fail('MIGRATION_JOURNAL_CHANGED');
  await guards(writer);
  await takeControls(writer,control,workspace,state,{repairPreparation:restore&&state.phase==='preparing',releasing:state.phase==='releasing'});
  // The control handles serialize coordinators. Re-read after acquiring them;
  // stale requests must never overwrite a newer coordinator's external state.
  const current=json(await readPlain(join(workspace,'state.json'),1024*1024));
  if(JSON.stringify(current)!==JSON.stringify(state))fail('MIGRATION_JOURNAL_CHANGED');
  if(state.phase!=='releasing'){
   await retainCheck(writer,plan,{lock:true});
   const resuming=state.phase==='writing'||state.phase==='restoring';
   // The old intent belongs to the previous attempt. Object identities, not a
   // stale intent, authorize the new pass; never persist it under a new phase.
   state.intent=null;state.phase=restore?'restoring':resuming?'writing':'claiming';await save(workspace,state);
   const active=[];
   for(let i=0;i<plan.entries.length;i++){
    const entry=plan.entries[i],present=await writer.stat(entry.path),claimed=state.files[entry.path];
    if(!present){
     if(entry.old!==null)fail('MIGRATION_RECOVERY_CHANGED');
     if(restore)continue;
     if(claimed)fail('MIGRATION_RECOVERY_CHANGED');
     state.intent={kind:'create-payload',path:entry.path};await save(workspace,state);
     const id=await writer.lock(entry.path,null);state.files[entry.path]=id;await save(workspace,state);
    }else{
     if(!claimed&&entry.old===null)fail('MIGRATION_AMBIGUOUS_CREATION');
     const expectedIdentity=claimed??entry.identity;
     if(!sameMigrationObject(present,expectedIdentity))fail('MIGRATION_RECOVERY_CHANGED');
     const current=await writer.read(entry.path),currentHash=hash(current.bytes);
     // Torn writes may be restored only for a durably claimed object during a
     // writing/restoring phase; unrelated local edits are never silently adopted.
     if(!(claimed&&resuming)&&currentHash!==entry.oldHash&&!(claimed&&entry.old===null&&currentHash===hash(Buffer.alloc(0))))fail('MIGRATION_LOCAL_CHANGES');
     state.files[entry.path]=await writer.lock(entry.path,currentHash,expectedIdentity);await save(workspace,state);
    }
    active.push(i);
   }
   state.intent=null;state.phase=restore?'restoring':'writing';await save(workspace,state);
   for(const i of active){
    const entry=plan.entries[i];state.intent={kind:restore?'restore-payload':'write-payload',path:entry.path};await save(workspace,state);
    if(restore&&entry.old===null)await writer.delete(entry.path);
    else await writer.write(entry.path,restore?Buffer.from(entry.old,'base64'):targets[i].data);
    state.intent=null;await save(workspace,state);
   }
   await verifyOutcome(writer,plan,targets,outcome);
   await writer.releasePayload();
   state.phase='releasing';state.outcome=outcome;await save(workspace,state);
  }else{
   // Payload is never rewritten after startup barriers begin to disappear.
   await verifyOutcome(writer,plan,targets,outcome);await writer.releasePayload();
  }
  await releaseControls(writer,control,workspace,state);
  // Close target handles before recording completion, while the separate
  // external-journal lease still excludes a second coordinator.
  await writer.seal();state.phase=outcome;state.intent=null;await save(workspace,state);
  return {status:outcome==='complete'?'migrated-pending-verification':'restored',transaction:plan.transaction,version:outcome==='complete'?plan.targetVersion:'bete0.0.1',release_ready:false};
 });
 // A final journal-handle/transport close failure still rejects this call;
 // target completion is durable only after the separate seal acknowledgement.
 return result;
}
export const applyLegacyShellMigration=(workspace,options)=>continueMigration(workspace,options,false);
export const recoverLegacyShellMigration=(workspace,options)=>continueMigration(workspace,options,true);
export async function legacyMigrationStatus(workspace){
 if(typeof workspace!=='string'||!isAbsolute(workspace))fail('MIGRATION_ARGUMENTS_INVALID');
 const {plan,state}=await load(workspace);
 const finished=['complete','restored'].includes(state.phase);
 const suggestedActions=finished?[]:state.phase==='preparing'||state.phase==='restoring'?['recover']:state.phase==='releasing'?[state.outcome==='restored'?'recover':'apply']:['apply','recover'];
 return {schema:1,status:state.phase,transaction:plan.transaction,targetVersion:plan.targetVersion,recoveryRequired:!finished,suggestedActions,observation:'external-journal-only',targetVerified:false,restartEvidenceChecked:false,releasedControls:state.releasedControls.length,release_ready:false};
}
