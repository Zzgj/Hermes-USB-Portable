import test from 'node:test';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {startInstallerGui} from '../scripts/installer-gui-server.mjs';

test('shutdown fences a start whose accepted request body is still pending',async()=>{
 let calls=0;
 const service=await startInstallerGui({packageRoot:fileURLToPath(new URL('../../',import.meta.url)),platform:'win32',install:async()=>{calls++;return {status:'prepared-not-accepted'};}});
 const body=JSON.stringify({mode:'INSTALL',target:'G:\\Hermes-Test-GUI',proxyUrl:'',resumeWork:null,confirmed:true,requestId:randomUUID()});
 const pending=request(service.origin+'/api/start',{method:'POST',headers:{Authorization:'Bearer '+service.token,Origin:service.origin,'Content-Type':'application/json','Content-Length':Buffer.byteLength(body),Expect:'100-continue'}});
 const result=new Promise((resolve,reject)=>{pending.on('response',response=>{response.resume();response.on('end',()=>resolve(response.statusCode));});pending.on('error',reject);});
 // The server sends 100 Continue before dispatching the body reader. Its
 // acknowledgement is a deterministic admission barrier, not a timed sleep.
 const admitted=once(pending,'continue');
 pending.flushHeaders();
 try{
  await admitted;
  const closed=await fetch(service.origin+'/api/close',{method:'POST',headers:{Authorization:'Bearer '+service.token,Origin:service.origin,'Content-Type':'application/json'},body:JSON.stringify({confirmed:true})});
  assert.equal(closed.status,200);await closed.json();
  pending.end(body);
  assert.equal(await result,409);
  assert.equal(calls,0);
 }finally{
  pending.destroy();
  await result.catch(()=>{});
  await service.close();
 }
});
