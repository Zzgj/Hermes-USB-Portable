// Installer-owned, append-only recovery attempts. Not an existing-instance updater.
// Receipts describe trusted local attempts, not protection against a hostile OS user.
import {readFile,open,mkdir,lstat,readdir,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join,dirname,relative,isAbsolute} from 'node:path';
import {safeInstallerFailure} from './installer-diagnostics.mjs';

const fail=code=>{throw new Error(code);};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const recoverableSteps=new Set(['python-dependencies','python-check','dashboard-dependencies','dashboard-build','workbench-dependencies','workbench-build']);
const attemptName=n=>'attempt-'+String(n).padStart(6,'0');
const fixedTarget=['.cache/runtimes/windows-x64','.cache/preparation/project','src/hermes-agent'];
const mutableTarget=[
 '.cache/runtimes/windows-x64/venv',
 '.cache/preparation/project/workbench/node_modules','.cache/preparation/project/workbench/dist',
 'src/hermes-agent/node_modules','src/hermes-agent/web/node_modules',
 'src/hermes-agent/hermes_cli/web_dist',
];
const auxiliaryTrees=['.cache/uv-cache','.cache/npm-cache','.cache/preparation/tmp'];
const emptyDirectories=['data','.cache/preparation/profile','.cache/windows-appdata','.cache/windows-localappdata'];
const controlFiles=['logs/diagnostics/p2-install-active.json','.cache/p2-npmrc'];
const under=(a,b)=>b===a||b.startsWith(a+'/');
async function plain(path){
 const parent=dirname(path);if(parent!==path)await plain(parent);
 const st=await lstat(path);if(st.isSymbolicLink())fail('INSTALL_RECOVERY_LINK');return st;
}
async function exists(path){try{await lstat(path);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
async function json(path,max=32*1024*1024){
 const st=await plain(path);if(!st.isFile()||st.size>max)fail('INSTALL_RECOVERY_RECORD');
 try{return JSON.parse(await readFile(path,'utf8'));}catch{fail('INSTALL_RECOVERY_RECORD');}
}
async function publish(path,value){
 const file=await open(path,'wx',0o600);
 try{await file.writeFile(JSON.stringify(value)+'\n');await file.sync();}finally{await file.close();}
}
async function scan(root,prefix='',skip=[]){
 const out=[];
 for(const name of (await readdir(join(root,prefix))).sort()){
  const p=prefix?prefix+'/'+name:name;
  const info=await lstat(join(root,p));
  if(info.isSymbolicLink()){await generatedLink(root,p,skip);continue;}
  await plain(join(root,p));
  if(info.isDirectory()){
   if(!skip.some(s=>under(s,p)))out.push({path:p,type:'directory'});
   out.push(...await scan(root,p,skip));
  }
  else if(info.isFile()){
   if(!skip.some(s=>under(s,p))){const bytes=await readFile(join(root,p));out.push({path:p,size:bytes.length,sha256:hash(bytes)});}
  }else fail('INSTALL_RECOVERY_LINK');
 }
 return out;
}
async function generatedLink(root,p,allowed){
 const owner=allowed.find(s=>p!==s&&under(s,p));
 if(!owner)fail('INSTALL_RECOVERY_LINK');
 let resolved;
 try{resolved=await realpath(join(root,p));}catch{fail('INSTALL_RECOVERY_LINK');}
 const destination=relative(root,resolved).split('\\').join('/');
 if(isAbsolute(destination)||destination==='..'||destination.startsWith('../'))fail('INSTALL_RECOVERY_LINK');
 // npm bin links may point within their own generated dependency tree, never
 // to another runtime, cache or control directory. Do not recurse through links.
 if(under(owner,destination)&&(await plain(resolved)).isFile())return;
 // The assembler installs only the pinned kernel's explicit web workspace.
 // Its declared name must match the exact node_modules link, not an arbitrary
 // link elsewhere that happens to resolve to the same directory.
 if(owner==='src/hermes-agent/node_modules'&&destination==='src/hermes-agent/web'){
  const manifest=await json(join(root,destination,'package.json'),1024*1024);
  if(typeof manifest.name==='string'&&/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/.test(manifest.name)&&p===owner+'/'+manifest.name){
   if((await plain(resolved)).isDirectory())return;
  }
 }
 fail('INSTALL_RECOVERY_LINK');
}
async function snapshot(root,subtrees,skip=[]){
 const entries=[];
 for(const p of subtrees){if(!(await plain(join(root,p))).isDirectory())fail('INSTALL_RECOVERY_CHANGED');entries.push(...await scan(root,p,skip));}
 return entries;
}
async function match(root,subtrees,expected,skip=[]){
 if(!Array.isArray(expected)||expected.length===0||expected.length>200000)fail('INSTALL_RECOVERY_RECORD');
 const actual=await snapshot(root,subtrees,skip);
 if(JSON.stringify(actual)!==JSON.stringify(expected))fail('INSTALL_RECOVERY_CHANGED');
}
function bindingEqual(a,b){return JSON.stringify(a)===JSON.stringify(b);}
export function recoveryBinding({target,manifest,packageIdentity}){
 return {schema:1,target,packageIdentity,projectCommit:manifest.projectCommit,baseline:manifest.baseline,version:manifest.version};
}
export async function createRecovery(work,binding,source){
 if(!isAbsolute(work)||!isAbsolute(binding.target)||!/^hermes(?:-proxy)?$/.test(source))fail('INSTALL_RECOVERY_RECORD');
 const dir=join(work,'recovery');await mkdir(dir);
 const immutable=await snapshot(work,['runtime','project',source]);
 const inventory=join(work,'runtime-inventory.json');await plain(inventory);
 await publish(join(dir,'identity.json'),{schema:1,binding,source,inventorySha256:hash(await readFile(inventory)),immutable});
 return {work,binding,source};
}
export async function inspectRecovery(work,binding){
 if(!isAbsolute(work)||await realpath(work)!==work)fail('INSTALL_RECOVERY_RECORD');
 if(!await exists(join(work,'recovery','identity.json')))fail('INSTALL_RECOVERY_LEGACY');
 const record=await json(join(work,'recovery','identity.json'));
 if(record.schema!==1||!bindingEqual(record.binding,binding)||!/^hermes(?:-proxy)?$/.test(record.source))fail('INSTALL_RECOVERY_IDENTITY');
 const inventory=join(work,'runtime-inventory.json');await plain(inventory);
 if(hash(await readFile(inventory))!==record.inventorySha256)fail('INSTALL_RECOVERY_CHANGED');
 for(const p of ['tmp','profile'])if(!(await plain(join(work,p))).isDirectory())fail('INSTALL_RECOVERY_CHANGED');
 const npmrc=await plain(join(work,'empty-npmrc'));
 if(!npmrc.isFile()||npmrc.size!==0)fail('INSTALL_RECOVERY_CHANGED');
 await match(work,['runtime','project',record.source],record.immutable);
 return {work,binding,source:record.source};
}
async function attempts(work){
 const names=(await readdir(join(work,'recovery'))).filter(n=>n.startsWith('attempt-')).sort();
 if(names.length>=1000||names.some((n,i)=>n!==attemptName(i)))fail('INSTALL_RECOVERY_RECORD');
 return names;
}
export async function claimRecovery(context,{resume=false}={}){
 const {work,binding}=context;const names=await attempts(work);
 if(resume){
  if(names.length===0)fail('INSTALL_RECOVERY_RECORD');
  const previous=await json(join(work,'recovery',names.at(-1),'outcome.json'),4096);
  if(previous.schema!==1||previous.attempt!==names.length-1||previous.state!=='resumable'||previous.outerExited!==true||previous.innerExited!==true||!recoverableSteps.has(previous.step))fail('INSTALL_RECOVERY_BLOCKED');
  await verifyTargetCheckpoint(context);
 }else if(names.length)fail('INSTALL_RECOVERY_BLOCKED');
 const number=names.length,dir=join(work,'recovery',attemptName(number));
 // mkdir is the exclusive claim. Its presence consumes the previous permission
 // before any command; a crash or a missing outcome never falls back to it.
 try{await mkdir(dir);}catch(e){if(e.code==='EEXIST')fail('INSTALL_RECOVERY_BUSY');throw e;}
 await publish(join(dir,'claim.json'),{schema:1,attempt:number,binding});
 return {...context,number,dir,resume};
}
export async function claimAssembler(options){
 const {recoveryWork:work,recoveryAttempt:number,recoveryBinding:binding}=options;
 if(!isAbsolute(work)||!Number.isInteger(number)||number<0||number>=1000||binding?.target!==options.target||binding?.projectCommit!==options.projectCommit)fail('INSTALL_RECOVERY_RECORD');
 const names=await attempts(work);if(names.length!==number+1)fail('INSTALL_RECOVERY_BLOCKED');
 const dir=join(work,'recovery',attemptName(number));
 const claim=await json(join(dir,'claim.json'),4096);
 if(claim.schema!==1||claim.attempt!==number||!bindingEqual(claim.binding,binding)||await exists(join(dir,'outcome.json')))fail('INSTALL_RECOVERY_IDENTITY');
 if(options.progressFile!==join(dir,'progress.json')||options.inventory!==join(work,'runtime-inventory.json')||options.project!==join(work,'project')||options.runtime!==join(work,'runtime'))fail('INSTALL_RECOVERY_IDENTITY');
 const context=await inspectRecovery(work,binding);
 if(options.source!==join(work,context.source)||options.resume!==(number>0))fail('INSTALL_RECOVERY_IDENTITY');
 if(options.resume)await verifyTargetCheckpoint(context);
 try{await mkdir(join(dir,'assembler-claim'));}catch(e){if(e.code==='EEXIST')fail('INSTALL_RECOVERY_BUSY');throw e;}
 return {...context,number,dir,resume:options.resume};
}
async function checkTargetBoundary(target){
 await plain(target);
 const marker=await json(join(target,'logs','diagnostics','p2-install-active.json'),4096);
 if(marker.schema!==1||marker.kind!=='native-experiment-preparation'||marker.recovery!=='preserve-and-review'||marker.release_ready!==false)fail('INSTALL_RECOVERY_BLOCKED');
 for(const name of await readdir(target))if(!['.cache','src','data','logs'].includes(name))fail('INSTALL_RECOVERY_BLOCKED');
 for(const p of ['.cache/runtimes/windows-x64/ready.flag','logs/diagnostics/native-experiment-preparation.json'])if(await exists(join(target,p)))fail('INSTALL_RECOVERY_BLOCKED');
 if((await readdir(join(target,'data'))).length)fail('INSTALL_RECOVERY_BLOCKED');
 // A user npm config outside the fixed source snapshot could alter routing or
 // lifecycle scripts. This installer never needs a nonempty one here.
 const npmrc=join(target,'.cache','p2-npmrc');
 if(await exists(npmrc)){const st=await plain(npmrc);if(!st.isFile()||st.size!==0)fail('INSTALL_RECOVERY_CHANGED');}
 // Inspect filesystem types without reading generated caches or private data.
 const trees=[...fixedTarget,...auxiliaryTrees],permitted=[...trees,...emptyDirectories,...controlFiles];
 async function namespace(prefix=''){
  for(const name of await readdir(join(target,prefix))){
   const p=prefix?prefix+'/'+name:name,st=await lstat(join(target,p));
   if(st.isSymbolicLink()){await generatedLink(target,p,mutableTarget);continue;}
   await plain(join(target,p));
   const inTree=trees.some(tree=>under(tree,p));
   const parent=permitted.some(path=>path.startsWith(p+'/'));
   if(st.isDirectory()){
    if(!inTree&&!parent&&!emptyDirectories.includes(p))fail('INSTALL_RECOVERY_CHANGED');
    await namespace(p);
   }else if(st.isFile()){
    if(trees.includes(p)||mutableTarget.includes(p))fail('INSTALL_RECOVERY_CHANGED');
    if(!inTree&&!controlFiles.includes(p))fail('INSTALL_RECOVERY_CHANGED');
   }else fail('INSTALL_RECOVERY_LINK');
  }
 }
 await namespace();
 for(const p of emptyDirectories){
  if(await exists(join(target,p))&&(await readdir(join(target,p))).length)fail('INSTALL_RECOVERY_CHANGED');
 }
}
export async function checkpointTarget(context){
 await checkTargetBoundary(context.binding.target);
 const immutable=await snapshot(context.binding.target,fixedTarget,mutableTarget);
 await publish(join(context.work,'recovery','target.json'),{schema:1,binding:context.binding,immutable});
}
export async function verifyTargetCheckpoint(context){
 const record=await json(join(context.work,'recovery','target.json'));
 if(record.schema!==1||!bindingEqual(record.binding,context.binding))fail('INSTALL_RECOVERY_IDENTITY');
 await checkTargetBoundary(context.binding.target);
 await match(context.binding.target,fixedTarget,record.immutable,mutableTarget);
}
export async function finishRecovery(attempt,{success=false,step=null,outerExited=false,innerExited=false,onBlocked=()=>{}}={}){
 let state=success?'complete':'blocked';
 let blockReason=success?null:'INSTALL_RECOVERY_BLOCKED';
 if(!success&&outerExited===true&&innerExited===true&&recoverableSteps.has(step)){
  try{await verifyTargetCheckpoint(attempt);state='resumable';blockReason=null;}
  catch(error){state='blocked';blockReason=safeInstallerFailure(error,'recovery-verify').reason;}
 }
 // An outcome is immutable; later observers cannot rewrite an unknown attempt.
 await publish(join(attempt.dir,'outcome.json'),{schema:1,attempt:attempt.number,state,step,outerExited:outerExited===true,innerExited:innerExited===true,blockReason});
 if(blockReason!==null)onBlocked(blockReason);
 return state;
}
