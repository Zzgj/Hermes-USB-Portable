import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createNativeEntryManager} from '../scripts/native-entry-manager.mjs';
import {acquireInstanceLock} from '../scripts/instance-lock.mjs';
import {acquireLegacyStartup} from '../../scripts/shell-update-core.mjs';

async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'native-manager-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const home=join(root,'data');await mkdir(home);
 return {root,home};
}
test('native entry shares the existing instance lock',async t=>{
 const {home}=await fixture(t);let starts=0,finish;
 const closed=new Promise(resolve=>{finish=resolve;});
 const adapter={prepare:async()=>({start:async()=>{starts++;return {closed,stop:async()=>{}};}})};
 const manager=await createNativeEntryManager({home,adapters:{cli:adapter}});
 const occupied=await acquireInstanceLock(home);
 try{await assert.rejects(manager.start('cli'),/INSTANCE_LOCKED/);assert.equal(starts,0);}
 finally{await occupied.release();}
 await manager.start('cli');
 try{await assert.rejects(acquireInstanceLock(home),/INSTANCE_LOCKED/);}
 finally{finish({treeExited:true});await manager.closed;}
 const next=await acquireInstanceLock(home);await next.release();
});
test('unavailable adapter releases only its newly acquired lock',async t=>{
 const {home}=await fixture(t);
 const manager=await createNativeEntryManager({home,adapters:{}});
 await assert.rejects(manager.start('dashboard'),/ENTRY_ADAPTER_UNAVAILABLE/);
 await assert.rejects(lstat(join(home,'.p2-manager-lock')),error=>error.code==='ENOENT');
});
test('recovery marker prevents preparation and launch',async t=>{
 const {root,home}=await fixture(t);let prepared=false;
 await mkdir(join(root,'logs','diagnostics'),{recursive:true});
 await writeFile(join(root,'logs','diagnostics','p2-install-active.json'),'{}');
 const manager=await createNativeEntryManager({home,adapters:{cli:{prepare:()=>{prepared=true;}}}});
 await assert.rejects(manager.start('cli'),/INTERRUPTED_INSTALL/);
 assert.equal(prepared,false);
});

test('actual manager adopts bootstrap lease and releases after confirmed tree exit',async t=>{
 const {root,home}=await fixture(t),lock=await acquireLegacyStartup(root);let releases=0,finish;
 const lease={root,home,claimed:false,release:async()=>{releases++;await lock.release();}};
 const closed=new Promise(resolve=>{finish=resolve;});
 const manager=await createNativeEntryManager({home,initialLease:lease,adapters:{cli:{prepare:async()=>({start:async()=>({closed,stop:async()=>{}})})}}});
 await manager.start('cli');assert.equal(lease.claimed,true);assert.equal(releases,0);
 await assert.rejects(acquireInstanceLock(home),/INSTANCE_LOCKED/);
 finish({treeExited:true});await manager.closed;assert.equal(releases,1);assert.equal(manager.status().state,'idle');
 const next=await acquireInstanceLock(home);await next.release();
 await assert.rejects(manager.start('cli'),/ENTRY_STARTUP_LEASE_USED/);
});

test('actual manager preserves claimed bootstrap lease on unconfirmed launch',async t=>{
 const {root,home}=await fixture(t),lock=await acquireLegacyStartup(root);let releases=0;
 // The fixture launches no process. Cleanup may release this test-owned lock;
 // production unknown-process handling must not do so.
 const lease={root,home,claimed:false,release:async()=>{releases++;await lock.release();}};
 const manager=await createNativeEntryManager({home,initialLease:lease,adapters:{cli:{prepare:async()=>({start:async()=>{throw new Error('synthetic-unknown');}})}}});
 try{
  await assert.rejects(manager.start('cli'),/ENTRY_START_UNCONFIRMED/);
  assert.equal(lease.claimed,true);assert.equal(manager.status().state,'unknown');assert.equal(releases,0);
  await assert.rejects(acquireInstanceLock(home),/INSTANCE_LOCKED/);
 }finally{await lock.release();}
});

test('actual manager rejects a foreign or previously claimed startup lease',async t=>{
 const {home}=await fixture(t);let releases=0;
 for(const change of [{home:join(home,'other')},{claimed:true}]){
  const initialLease={home,claimed:false,release:async()=>{releases++;},...change};
  await assert.rejects(createNativeEntryManager({home,initialLease,adapters:{}}),/INVALID_ENTRY_STARTUP_LEASE/);
 }
 assert.equal(releases,0);
});
