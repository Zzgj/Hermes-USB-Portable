import {realpath,lstat} from 'node:fs/promises';
import {isAbsolute,dirname,join} from 'node:path';
import {acquireInstanceLock} from './instance-lock.mjs';
import {createNativeEntrySession} from './native-entry-session.mjs';

// Server-owned configuration only. Never accept home, commands or adapters from HTTP.
// A concrete adapter must provide prepare() (no process effects) and a start closure.
// This does not certify that legacy launchers participate in the shared lock.
export async function createNativeEntryManager({home,adapters,beforePrepare,initialLease}){
 if(typeof home!=='string'||!isAbsolute(home))throw new Error('INVALID_ENTRY_HOME');
 const root=await realpath(home);
 if(!(await lstat(root)).isDirectory())throw new Error('INVALID_ENTRY_HOME');
 if(initialLease&&(initialLease.home!==root||initialLease.claimed||typeof initialLease.release!=='function'))throw new Error('INVALID_ENTRY_STARTUP_LEASE');
 const selected={cli:adapters?.cli,dashboard:adapters?.dashboard};
 const checkRecovery=async()=>{
  try{
   await lstat(join(dirname(root),'logs','diagnostics','p2-install-active.json'));
   throw new Error('INTERRUPTED_INSTALL_REQUIRES_RECOVERY');
  }catch(error){if(error.code!=='ENOENT')throw error;}
 };
 return createNativeEntrySession({
  acquire:async()=>{
   await checkRecovery();
   if(initialLease){if(initialLease.claimed)throw new Error('ENTRY_STARTUP_LEASE_USED');initialLease.claimed=true;return initialLease;}
   return acquireInstanceLock(root);
  },
  prepare:async kind=>{
   // Repeat after lock acquisition: installation may have begun during acquisition.
   await checkRecovery();
   if(beforePrepare)await beforePrepare();
   const adapter=selected[kind];
   if(typeof adapter?.prepare!=='function')throw new Error('ENTRY_ADAPTER_UNAVAILABLE');
   return adapter.prepare({home:root});
  },
 });
}
