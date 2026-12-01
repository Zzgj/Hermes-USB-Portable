import test from 'node:test';
import assert from 'node:assert/strict';
import {validateInstallerProxy,dependencyNetworkEnvironment,withNetworkFallback,safeInstallerFailure,createInstallerSteps} from '../scripts/installer-diagnostics.mjs';

test('proxy is explicit loopback HTTP only and never accepts credentials or remote routing',()=>{
 assert.equal(validateInstallerProxy(''), '');
 assert.equal(validateInstallerProxy('http://127.0.0.1:7897'),'http://127.0.0.1:7897');
 for(const p of ['http://user:password@127.0.0.1:7897','https://127.0.0.1:7897','http://example.invalid:7897','http://127.0.0.1:7897/path','http://127.0.0.1:0','http://127.0.0.1:65536','http://127.0.0.1:7897?secret','socks5://127.0.0.1:7897'])assert.throws(()=>validateInstallerProxy(p),/INSTALL_PROXY_INVALID/);
 const env=dependencyNetworkEnvironment('http://127.0.0.1:7897');
 assert.equal(env.HTTPS_PROXY,'http://127.0.0.1:7897');assert.equal(env.npm_config_https_proxy,env.HTTPS_PROXY);
 assert.equal(env.UV_HTTP_RETRIES,'1');assert.equal(env.npm_config_fetch_retries,'1');
 assert.equal(dependencyNetworkEnvironment('').HTTPS_PROXY,undefined);
});

test('network fallback is serial, fixed to one direct and one explicit proxy attempt',async()=>{
 const calls=[];let active=0;
 const result=await withNetworkFallback('http://127.0.0.1:7897',async(mode,proxy)=>{
  assert.equal(active++,0);calls.push({mode,proxy});active--;
  if(mode==='direct')throw Object.assign(new Error('NETWORK_CONNECT'),{treeExited:true,networkOperation:true});
  return 'fixed-source';
 });
 assert.equal(result,'fixed-source');assert.deepEqual(calls,[{mode:'direct',proxy:''},{mode:'proxy',proxy:'http://127.0.0.1:7897'}]);
});

test('unknown cleanup, non-network and trust failures never authorize retry',async()=>{
 for(const [reason,treeExited,networkOperation] of [['NETWORK_CONNECT',false,true],['NETWORK_CONNECT',true,false],['NETWORK_TLS',true,true],['NETWORK_AUTH',true,true],['GIT_REVISION_MISSING',true,true],['INSTALL_DISK_FULL',true,true]]){
  let calls=0;
  await assert.rejects(withNetworkFallback('http://127.0.0.1:7897',async()=>{calls++;throw Object.assign(new Error(reason),{treeExited,networkOperation});}));
  assert.equal(calls,1,reason);
 }
});

test('dependency categories are projected but never enable automatic proxy fallback',async()=>{
 for(const reason of ['DEPENDENCY_LOCK_MISMATCH','DEPENDENCY_EXTRA_MISSING','DEPENDENCY_RESOLUTION','DEPENDENCY_PLATFORM','DEPENDENCY_BUILD','DEPENDENCY_DOWNLOAD']){
  const projected=safeInstallerFailure({message:reason,treeExited:true,exitCode:1,stderr:'PRIVATE'},'python-dependencies');
  assert.equal(projected.reason,reason);assert.equal(projected.step,'python-dependencies');
  assert.equal(JSON.stringify(projected).includes('PRIVATE'),false);
  let attempts=0;
  await assert.rejects(withNetworkFallback('http://127.0.0.1:7897',async()=>{
   attempts++;throw Object.assign(new Error(reason),{treeExited:true,networkOperation:true});
  }),e=>e.message===reason);
  assert.equal(attempts,1);
 }
});

test('direct success does not try proxy; missing proxy or failed proxy stops with safe attempts',async()=>{
 let calls=0;assert.equal(await withNetworkFallback('http://127.0.0.1:7897',async()=>{calls++;return 'ok';}),'ok');assert.equal(calls,1);
 for(const proxy of ['', 'http://127.0.0.1:7897']){
  const attempts=[];
  await assert.rejects(withNetworkFallback(proxy,async mode=>{attempts.push(mode);throw Object.assign(new Error('NETWORK_TIMEOUT'),{treeExited:true,networkOperation:true});}),e=>{
   assert.deepEqual(e.attempts.map(a=>a.mode),attempts);assert.ok(e.attempts.every(a=>a.reason==='NETWORK_TIMEOUT'));return true;
  });assert.equal(attempts.length,proxy?2:1);
 }
});

test('progress has stable step IDs and failure projection never echoes private diagnostics',async()=>{
 const events=[],steps=createInstallerSteps(e=>events.push(e),{heartbeatMs:5});
 await assert.rejects(steps.run('kernel-fetch-direct',async()=>{await new Promise(r=>setTimeout(r,12));throw Object.assign(new Error('secret token and path'),{treeExited:false});}));
 assert.ok(events.some(e=>e.state==='waiting'));assert.equal(events[0].step,'kernel-fetch-direct');assert.equal(events.at(-1).state,'failed');
 assert.equal(events.at(-1).reason,'INSTALL_UNKNOWN');assert.equal(JSON.stringify(events).includes('secret'),false);
 const before=events.length;await new Promise(r=>setTimeout(r,15));assert.equal(events.length,before);
 assert.equal(safeInstallerFailure({message:'NETWORK_TLS',exitCode:128,treeExited:true},'kernel-fetch-direct').reason,'NETWORK_TLS');
 assert.equal(safeInstallerFailure({message:'secret',step:'private-path'},'assembly').step,'assembly');
});
