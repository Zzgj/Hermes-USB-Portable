import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {startControlServer} from '../scripts/control-server.mjs';
async function fixture(t,shellUpdates){
 const root=await mkdtemp(join(tmpdir(),'shell-http-'));await writeFile(join(root,'index.html'),'synthetic');
 const server=await startControlServer({assets:root,shellUpdates,startInstance:async()=>{throw new Error('must not start');}});
 t.after(async()=>{await server.close();await rm(root,{recursive:true,force:true});});
 return {...server,headers:{Authorization:'Bearer '+server.token,Origin:server.origin}};
}
const state={phase:'idle',currentVersion:'bete0.0.2',latestVersion:null,reason:null};
test('shell endpoints require auth and Origin, reject bodies/paths, and never expose apply',async t=>{
 let calls=0;const s=await fixture(t,{status:()=>({...state,private:'DO_NOT_PROJECT'}),check:async()=>{calls++;return {...state,phase:'available',latestVersion:'bete0.0.3'};},stage:async()=>{calls++;return {...state,phase:'staged'};},close:()=>{}});
 const url=s.origin+'/api/shell-update/check';
 assert.equal((await fetch(url,{method:'POST'})).status,403);
 assert.equal((await fetch(url,{method:'POST',headers:{Authorization:s.headers.Authorization}})).status,403);
 assert.equal((await fetch(url,{method:'POST',headers:s.headers,body:'{}'})).status,400);
 assert.equal((await fetch(url+'?url=https://invalid',{method:'POST',headers:s.headers})).status,400);
 assert.equal((await fetch(s.origin+'/api/shell-update/apply',{method:'POST',headers:s.headers})).status,404);
 assert.equal(calls,0);
 assert.deepEqual(await (await fetch(s.origin+'/api/shell-update/status',{headers:s.headers})).json(),state);
 assert.equal((await fetch(url,{method:'POST',headers:s.headers})).status,200);assert.equal(calls,1);
});
test('held staging excludes a second mutation and close cancels the held operation',async t=>{
 let release,entered,closed=0;const barrier=new Promise(r=>{entered=r;});
 const s=await fixture(t,{status:()=>state,check:async()=>state,stage:()=>new Promise(r=>{release=r;entered();}),close:()=>{closed++;release?.(state);}});
 const pending=fetch(s.origin+'/api/shell-update/stage',{method:'POST',headers:s.headers}).catch(()=>null);await barrier;
 assert.equal((await fetch(s.origin+'/api/shell-update/check',{method:'POST',headers:s.headers})).status,409);
 assert.equal((await fetch(s.origin+'/api/start',{method:'POST',headers:s.headers})).status,409);
 // A disconnect is an unknown client outcome, not permission to install anything.
 await s.close();assert.equal((await pending).status,503);assert.equal(closed,1);
});
test('legacy missing update service reports unavailable rather than fake up-to-date',async t=>{
 const s=await fixture(t,undefined);assert.equal((await fetch(s.origin+'/api/shell-update/status',{headers:s.headers})).status,404);
});
test('untrusted service fields and failure details are not projected',async t=>{
 const s=await fixture(t,{status:()=>({...state,reason:'PRIVATE',latestVersion:'SECRET',extra:'SECRET'}),check:async()=>{throw new Error('PRIVATE');},close:()=>{}});
 const result=await (await fetch(s.origin+'/api/shell-update/status',{headers:s.headers})).json();assert.deepEqual(result,state);
 const failure=await (await fetch(s.origin+'/api/shell-update/check',{method:'POST',headers:s.headers})).json();assert.deepEqual(failure,{error:'SHELL_UPDATE_FAILED'});
});
