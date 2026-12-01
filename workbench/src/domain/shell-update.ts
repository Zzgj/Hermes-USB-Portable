export type ShellPhase='idle'|'checking'|'available'|'no-release'|'staging'|'staged'|'failed';
export interface ShellStatus{readonly phase:ShellPhase;readonly currentVersion:string|null;readonly latestVersion:string|null;readonly reason:string|null;}
export type ShellInstallationPhase='baseline'|'awaiting-start'|'control-ready'|'confirmed'|'restored'|'recovery-required'|'unknown';
export interface ShellInstallation{readonly status:ShellInstallationPhase;readonly version:string|null;}
const installationPhases=['baseline','awaiting-start','control-ready','confirmed','restored','recovery-required','unknown'];
const phases=['idle','checking','available','no-release','staging','staged','failed'];
const reasons=['SHELL_BOOTSTRAP_REQUIRED','SHELL_RELEASE_INVALID','SHELL_RELEASE_CHANGED','SHELL_DOWNLOAD_REFUSED','SHELL_DOWNLOAD_TOO_LARGE','SHELL_HASH_MISMATCH','SHELL_BUNDLE_INVALID','SHELL_LINK_REJECTED','SHELL_OPERATION_FAILED','SHELL_START_NOT_CONFIRMED'];
export function decodeShellInstallation(value:unknown):ShellInstallation{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('SHELL_RESPONSE_INVALID');
 const v=value as Record<string,unknown>;
 if(Object.keys(v).sort().join(',')!=='status,version'||!installationPhases.includes(v.status as string)||!(v.version===null||typeof v.version==='string'&&/^bete\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v.version)))throw new Error('SHELL_RESPONSE_INVALID');
 return v as unknown as ShellInstallation;
}
export function decodeShellStatus(value:unknown):ShellStatus{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('SHELL_RESPONSE_INVALID');
 const v=value as Record<string,unknown>;
 const version=(s:unknown)=>s===null||typeof s==='string'&&/^bete\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(s);
 if(Object.keys(v).sort().join(',')!=='currentVersion,latestVersion,phase,reason'||!phases.includes(v.phase as string)||!version(v.currentVersion)||!version(v.latestVersion)||!(v.reason===null||reasons.includes(v.reason as string)))throw new Error('SHELL_RESPONSE_INVALID');
 return v as unknown as ShellStatus;
}
export async function requestShellUpdate(identity:string,action:'status'|'check'|'stage',signal:AbortSignal):Promise<ShellStatus>{
 if(!identity.trim()||!['status','check','stage'].includes(action))throw new Error('SHELL_REQUEST_INVALID');
 return decodeShellStatus(await requestShellValue(identity,action,signal));
}
export async function requestShellInstallation(identity:string,signal:AbortSignal):Promise<ShellInstallation>{
 if(!identity.trim())throw new Error('SHELL_REQUEST_INVALID');
 return decodeShellInstallation(await requestShellValue(identity,'installation',signal));
}
async function requestShellValue(identity:string,action:'status'|'check'|'stage'|'installation',signal:AbortSignal):Promise<unknown>{
 const response=await fetch('/api/shell-update/'+action,{method:action==='status'||action==='installation'?'GET':'POST',headers:{Authorization:'Bearer '+identity},credentials:'omit',cache:'no-store',redirect:'error',signal});
 if(!response.ok||!response.body){void response.body?.cancel().catch(()=>{});throw new Error(response.status===404?'SHELL_UNAVAILABLE':'SHELL_REQUEST_FAILED');}
 const reader=response.body.getReader();const chunks:Uint8Array[]=[];let length=0;
 let abort:()=>void=()=>{};
 const aborted=new Promise<never>((_,reject)=>{abort=()=>reject(new Error('SHELL_REQUEST_FAILED'));signal.addEventListener('abort',abort,{once:true});});
 try{while(true){signal.throwIfAborted();const {done,value}=await Promise.race([reader.read(),aborted]);if(done)break;length+=value.byteLength;if(length>4096)throw new Error('SHELL_RESPONSE_INVALID');chunks.push(value);}
  const bytes=new Uint8Array(length);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.length;}signal.throwIfAborted();return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)) as unknown;
 }finally{signal.removeEventListener('abort',abort);void reader.cancel().catch(()=>{});reader.releaseLock();}
}
