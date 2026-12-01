import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {request as httpRequest} from 'node:http';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {startInstallerGui} from '../scripts/installer-gui-server.mjs';
import {createGuiProgress,projectGuiEvent,finishGuiProgress} from '../scripts/installer-gui-state.mjs';
import {parseFileMeasurement} from '../scripts/installer-diagnostics.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const payload=(extra={})=>({mode:'INSTALL',target:'G:\\Hermes-Test-GUI',proxyUrl:'',resumeWork:null,confirmed:true,requestId:randomUUID(),...extra});
async function until(fn){for(let n=0;n<150;n++){const result=await fn();if(result)return result;await new Promise(r=>setTimeout(r,10));}throw new Error('TEST_CONDITION_TIMEOUT');}
async function fixture(t,install,options={}){
 const service=await startInstallerGui({packageRoot:root,platform:'win32',install,...options});
 const request=(path,body,extra={})=>fetch(service.origin+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+service.token,...(body?{Origin:service.origin,'Content-Type':'application/json'}:{}),...extra},body:body?JSON.stringify(body):undefined});
 const state=async()=>await (await request('/api/state')).json();
 t.after(()=>service.close());
 return {...service,request,state};
}
test('file measurements are bounded counts, not timer-derived percentages',()=>{
 assert.deepEqual(parseFileMeasurement({unit:'files',current:2,total:8,secret:'PRIVATE'}),{unit:'files',current:2,total:8,percent:25});
 for(const value of [null,{unit:'files',current:9,total:8},{unit:'files',current:0,total:0},{unit:'files',current:-1,total:8}])assert.equal(parseFileMeasurement(value),null);
});
test('nested live events retain the active dependency through assembly heartbeats',()=>{
 const state=createGuiProgress('INSTALL',1000);
 projectGuiEvent(state,{step:'python-dependencies',state:'started'},2000);
 projectGuiEvent(state,{step:'assembly',state:'waiting',elapsedSeconds:100},3000);
 assert.equal(state.currentStep,'python-dependencies');assert.equal(state.measurement,null);
 projectGuiEvent(state,{step:'kernel-fetch-direct',state:'progress',progress:{phase:'receiving',percent:40,current:4,total:10,receivedBytes:128}},4000);
 assert.equal(state.measurement.percent,40);
 projectGuiEvent(state,{step:'python-dependencies',state:'started'},5000);assert.equal(state.measurement,null);
 projectGuiEvent(state,{step:'python-dependencies',state:'waiting',elapsedSeconds:99999},6000);assert.equal(state.measurement,null);
 finishGuiProgress(state,false,7000);
 assert.equal(state.groups[4].status,'failed');assert.notEqual(state.groups[7].status,'completed');
 assert.equal(projectGuiEvent(state,{step:'readback',state:'completed'},8000),false);
});
test('bounded projections reject raw details and only reuse explicitly skipped groups',()=>{
 const state=createGuiProgress('RESUME');
 assert.equal(state.groups.filter(g=>g.status==='skipped').length,0);
 projectGuiEvent(state,{step:'recovery-verify',state:'completed'});
 assert.deepEqual(state.groups.filter(g=>g.status==='skipped').map(g=>g.id),['runtime','source']);
 for(let n=0;n<200;n++)projectGuiEvent(state,{step:'python-dependencies',state:'failed',reason:'DEPENDENCY_BUILD',stderr:'PRIVATE',path:'PRIVATE',token:'PRIVATE'});
 assert.equal(state.events.length,120);assert.equal(JSON.stringify(state).includes('PRIVATE'),false);
 assert.equal(projectGuiEvent(state,{step:'UNTRUSTED',state:'completed'}),false);
 finishGuiProgress(state,true);assert.equal(state.groups[1].status,'skipped');assert.equal(state.groups[7].status,'completed');
});
test('HTTP state requires a token; Host, Origin, media type and traversal gates precede all effects',async t=>{
 let calls=0;const f=await fixture(t,async()=>{calls++;return {status:'prepared-not-accepted'};});
 assert.equal((await fetch(f.origin+'/api/state')).status,403);
 assert.equal((await f.request('/api/state',null,{Authorization:'Bearer '+'x'.repeat(64)})).status,403);
 // fetch may replace Host; use a raw HTTP request to exercise the actual gate.
 const badHost=await new Promise((resolve,reject)=>{
  const r=httpRequest(f.origin+'/api/state',{headers:{Host:'attacker.invalid',Authorization:'Bearer '+f.token}},response=>{response.resume();resolve(response.statusCode);});
  r.on('error',reject);r.end();
 });
 assert.equal(badHost,403);
 assert.equal((await f.request('/api/start',payload(),{Origin:'http://attacker.invalid'})).status,403);
 assert.equal((await f.request('/api/start',payload(),{'Content-Type':'text/plain'})).status,403);
 assert.equal((await f.request('/api/start',payload(),{Origin:''})).status,403);
 assert.equal((await f.request('/api/start',payload({confirmed:false}))).status,400);
 assert.equal((await f.request('/api/start',payload({command:'PRIVATE'}))).status,400);
 assert.equal((await f.request('/api/start',payload({target:'relative'}))).status,400);
 assert.equal((await f.request('/api/start',payload({proxyUrl:'http://user:secret@127.0.0.1:7897'}))).status,400);
 assert.equal((await f.request('/workbench/scripts/installer-gui-server.mjs')).status,404);
 assert.equal(calls,0);
 const page=await fetch(f.origin+'/');assert.equal(page.status,200);assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 assert.equal((await f.state()).job,null);
});
test('one admitted operation streams real callback state; duplicate submission and shutdown are blocked',async t=>{
 let release;const gate=new Promise(r=>{release=r;});let calls=0;
 const f=await fixture(t,async(options,{event})=>{
  calls++;assert.equal(options.packageRoot,root);assert.equal(options.target,'G:\\Hermes-Test-GUI');
  event({step:'runtime-copy',state:'progress',measurement:{unit:'files',current:6,total:12},stderr:'PRIVATE'});
  await gate;event({step:'readback',state:'completed'});return {status:'prepared-not-accepted',work:'G:\\.hermes-online-SYNTHETIC'};
 });
 try{
  const first=payload();assert.equal((await f.request('/api/start',first)).status,202);
  await until(async()=>((await f.state()).job?.progress.measurement?.current===6));
  const state=await f.state();assert.equal(state.job.progress.measurement.percent,50);assert.equal(JSON.stringify(state).includes('PRIVATE'),false);
  assert.equal((await f.request('/api/start',first)).status,409);
  assert.equal((await f.request('/api/close',{confirmed:true})).status,409);
  assert.equal((await f.request('/api/start',payload())).status,409);assert.equal(calls,1);
 }finally{release();await until(async()=>((await f.state()).job?.progress.status==='succeeded'));}
 assert.equal((await f.request('/api/start',payload())).status,409);assert.equal(calls,1);
});
test('resumable failure keeps safe evidence and binds the next request to exact target/work',async t=>{
 let calls=0;
 const f=await fixture(t,async(options)=>{
  calls++;
  if(calls===1)throw Object.assign(new Error('PRIVATE RAW STDERR'),{diagnostic:{step:'python-dependencies',reason:'DEPENDENCY_LOCK_MISMATCH',exitCode:1,commandTreeExited:true,secret:'PRIVATE'},treeExited:true,recoveryState:'resumable',work:'G:\\.hermes-online-SYNTHETIC'});
  assert.equal(options.resumeWork,'G:\\.hermes-online-SYNTHETIC');return {status:'prepared-not-accepted'};
 });
 const first=payload();await f.request('/api/start',first);
 await until(async()=>((await f.state()).job?.progress.status==='failed'));
 const failed=await f.state();assert.equal(failed.job.result.resumeAllowed,true);assert.equal(JSON.stringify(failed).includes('PRIVATE'),false);
 assert.equal((await f.request('/api/start',first)).status,409);
 assert.equal((await f.request('/api/start',payload())).status,409);
 assert.equal((await f.request('/api/start',payload({mode:'RESUME',resumeWork:'G:\\wrong'}))).status,409);
 assert.equal((await f.request('/api/start',payload({mode:'RESUME',resumeWork:failed.job.result.work}))).status,202);
 await until(async()=>((await f.state()).job?.progress.status==='succeeded'));assert.equal(calls,2);
});
test('unknown teardown never offers resume even if a misleading recovery field is present',async t=>{
 const f=await fixture(t,async()=>{throw Object.assign(new Error('PRIVATE'),{recoveryState:'resumable',treeExited:false,work:'G:\\.hermes-online-SYNTHETIC'});});
 await f.request('/api/start',payload());await until(async()=>((await f.state()).job?.progress.status==='failed'));
 assert.equal((await f.state()).job.result.resumeAllowed,false);
 assert.equal((await f.request('/api/start',payload({mode:'RESUME',resumeWork:'G:\\.hermes-online-SYNTHETIC'}))).status,409);
});
test('actual platform gate refuses installation before invoking coordinator',async t=>{
 let calls=0;const f=await fixture(t,async()=>{calls++;},{platform:'linux'});
 assert.equal((await f.request('/api/start',payload())).status,400);assert.equal(calls,0);
});
test('close route closes only the idle owned service',async t=>{
 const f=await fixture(t,async()=>{});
 assert.equal((await f.request('/api/close',{confirmed:true})).status,200);
 await until(async()=>{try{await f.state();return false;}catch{return true;}});
});
test('browser implementation never injects raw HTML or automatically repeats installation posts',async()=>{
 const source=await readFile(new URL('../installer-ui/app.mjs',import.meta.url),'utf8');
 assert.equal(source.includes('innerHTML'),false);assert.equal(source.includes('setInterval'),false);
 assert.match(source,/history\.replaceState/);assert.match(source,/beforeunload/);assert.match(source,/requestId:crypto\.randomUUID/);
});
