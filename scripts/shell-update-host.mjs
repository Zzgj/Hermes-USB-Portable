// Read-only Windows host observation. Never change registry or persist raw IDs.
// Recovery deliberately requires uptime regression, not wall-clock boot estimates.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {hostname,uptime} from 'node:os';
import {join,isAbsolute} from 'node:path';
import {hash} from './shell-update-policy.mjs';
const execute=promisify(execFile);
export function validHost(value){return value!==null&&typeof value==='object'&&value.schema===1&&typeof value.hostId==='string'&&/^[a-f0-9]{64}$/.test(value.hostId)&&Number.isSafeInteger(value.uptimeSeconds)&&value.uptimeSeconds>=0;}
export async function inspectShellHost(){
 if(process.platform!=='win32')return null;
 try{
  const systemRoot=process.env.SystemRoot;if(!systemRoot||!isAbsolute(systemRoot))throw new Error();
  const {stdout}=await execute(join(systemRoot,'System32/reg.exe'),['query','HKLM\\SOFTWARE\\Microsoft\\Cryptography','/v','MachineGuid','/reg:64'],{encoding:'utf8',timeout:5000,maxBuffer:16384,windowsHide:true,env:{SystemRoot:systemRoot}});
  const matches=[...stdout.matchAll(/^\s*MachineGuid\s+REG_SZ\s+([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})\s*$/gim)];
  if(matches.length!==1)throw new Error();
  const result={schema:1,hostId:hash(matches[0][1].toLowerCase()+'\0'+hostname().toLowerCase()),uptimeSeconds:Math.floor(uptime())};
  if(!validHost(result))throw new Error();return result;
 }catch{throw new Error('SHELL_HOST_UNCONFIRMED');}
}
export function rebootProven(previous,current){
 // Conservative subset only: after reboot, recover before the earlier lock's
 // recorded uptime is reached. No proof for migrated/cloned/snapshot-restored
 // hosts, missing metadata or a clock/PID change; those require manual review.
 return validHost(previous)&&validHost(current)&&previous.hostId===current.hostId&&current.uptimeSeconds+60<previous.uptimeSeconds;
}
