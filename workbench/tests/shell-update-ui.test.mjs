// Supplemental regressions. Synthetic hook dispatcher is NOT a real browser.
// No HTTP listener, GitHub request, Hermes process, installation or disk staging.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import {renderToStaticMarkup} from 'react-dom/server';

const compile=path=>ts.transpileModule(readFileSync(new URL(path,import.meta.url),'utf8'),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
}).outputText;
function load(path,dependencies={},fetcher=()=>{throw new Error('UNEXPECTED_FETCH');}){
 const module={exports:{}};
 new Function('require','module','exports','fetch',compile(path))(name=>{
  assert.ok(Object.hasOwn(dependencies,name),'unexpected import '+name);return dependencies[name];
 },module,module.exports,fetcher);
 return module.exports;
}
const domain=fetcher=>load('../src/domain/shell-update.ts',{},fetcher);
const status=(phase='idle',overrides={})=>({phase,currentVersion:'bete1.0.0',latestVersion:null,reason:null,...overrides});
const available=()=>status('available',{latestVersion:'bete1.0.1'});
const staged=()=>status('staged',{latestVersion:'bete1.0.1'});
const signal=()=>new AbortController().signal;
const encoder=new TextEncoder();
function streamResponse(chunks,{httpStatus=200,keepOpen=false}={}){
 const state={cancelled:false};let index=0;
 const body=new ReadableStream({pull(controller){
  if(index<chunks.length){const chunk=chunks[index++];controller.enqueue(typeof chunk==='string'?encoder.encode(chunk):chunk);}
  else if(keepOpen)return new Promise(()=>{});
  else controller.close();
 },cancel(){state.cancelled=true;}});
 return {response:new Response(body,{status:httpStatus}),state};
}

test('actual decoder accepts the fixed phases and reasons, rejects extra/missing/unknown values',()=>{
 const d=domain();
 for(const phase of ['idle','checking','available','no-release','staging','staged','failed'])assert.deepEqual(d.decodeShellStatus(status(phase)),status(phase));
 for(const reason of ['SHELL_BOOTSTRAP_REQUIRED','SHELL_RELEASE_INVALID','SHELL_RELEASE_CHANGED','SHELL_DOWNLOAD_REFUSED','SHELL_DOWNLOAD_TOO_LARGE','SHELL_HASH_MISMATCH','SHELL_BUNDLE_INVALID','SHELL_LINK_REJECTED','SHELL_OPERATION_FAILED'])assert.equal(d.decodeShellStatus(status('failed',{reason})).reason,reason);
 const missing=status();delete missing.reason;
 for(const value of [null,[],false,missing,status('installed'),status('idle',{token:'PRIVATE'}),
  status('failed',{reason:'PRIVATE_EXCEPTION'}),status('failed',{reason:'toString'}),
  status('failed',{reason:'SHELL_HASH_MISMATCH: PRIVATE'}),status('idle',{currentVersion:'../private'}),
  status('idle',{latestVersion:'v1.0.0'}),status('idle',{currentVersion:42})]){
  assert.throws(()=>d.decodeShellStatus(value),/SHELL_RESPONSE_INVALID/);
 }
});

test('actual request fixes routes, methods, credentials, redirect and bodyless payloads',async()=>{
 const calls=[];const d=domain(async(...args)=>{calls.push(args);return Response.json(available());});
 for(const action of ['status','check','stage']){
  const abortSignal=signal();assert.deepEqual(await d.requestShellUpdate('synthetic',action,abortSignal),available());
  const [url,options]=calls.at(-1);
  assert.equal(url,'/api/shell-update/'+action);assert.equal(options.method,action==='status'?'GET':'POST');
  assert.equal(options.body,undefined);assert.equal(options.headers.Authorization,'Bearer synthetic');
  assert.equal(options.signal,abortSignal);assert.equal(options.credentials,'omit');
  assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');
 }
 for(const [identity,action] of [[' ','check'],['synthetic','install'],['synthetic','check?force=1']])await assert.rejects(d.requestShellUpdate(identity,action,signal()),/SHELL_REQUEST_INVALID/);
 assert.equal(calls.length,3);
});

test('actual requests reject unknown fields and reasons rather than trusting JSON',async()=>{
 for(const value of [status('idle',{privatePath:'/synthetic/private'}),status('failed',{reason:'PRIVATE_DETAIL'}),{accepted:true}]){
  await assert.rejects(domain(async()=>Response.json(value)).requestShellUpdate('synthetic','check',signal()),/SHELL_RESPONSE_INVALID/);
 }
});

test('response byte ceiling accepts 4096 bytes and cancels chunked overflow',async()=>{
 const json=JSON.stringify(available());
 const exact=json+' '.repeat(4096-Buffer.byteLength(json));
 assert.deepEqual(await domain(async()=>new Response(exact)).requestShellUpdate('synthetic','status',signal()),available());
 for(const chunks of [[exact,' '],[' '.repeat(4095),'中']]){
  const {response,state}=streamResponse(chunks,{keepOpen:true});
  await assert.rejects(domain(async()=>response).requestShellUpdate('synthetic','status',signal()),/SHELL_RESPONSE_INVALID/);
  assert.equal(state.cancelled,true);
 }
});

test('malformed UTF-8, truncated JSON and read errors reject and release readers',async()=>{
 for(const chunks of [[new Uint8Array([0x7b,0xff,0x7d])],['{"phase":']]){
  const {response}=streamResponse(chunks);
  await assert.rejects(domain(async()=>response).requestShellUpdate('synthetic','status',signal()));
  assert.equal(response.body.locked,false);
 }
 const response=new Response(new ReadableStream({start(c){c.error(new Error('SYNTHETIC_STREAM_ERROR'));}}));
 await assert.rejects(domain(async()=>response).requestShellUpdate('synthetic','status',signal()));
 assert.equal(response.body.locked,false);
});

test('abort during a stalled response body must settle without waiting for another chunk',async()=>{
 let started,bodyController,cancelled=false,settled=false;
 const reading=new Promise(resolve=>{started=resolve;});
 const response=new Response(new ReadableStream({
  start(controller){bodyController=controller;},
  pull(){started();return new Promise(()=>{});},
  cancel(){cancelled=true;},
 }));
 const controller=new AbortController();
 const pending=domain(async()=>response).requestShellUpdate('synthetic','status',controller.signal);
 // Attach rejection observation immediately, without turning rejection into success.
 const observed=pending.then(()=>{settled=true;return {ok:true};},()=>{settled=true;return {ok:false};});
 try{
  await reading;controller.abort();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(settled,true,'aborting a held body must release the pending request');
  assert.equal(cancelled,true,'aborted reader must cancel its body');
  assert.equal((await observed).ok,false);
 }finally{
  // Even a deliberately failing regression must not retain a stalled reader.
  if(!cancelled)bodyController.close();
  await observed;
 }
});

test('HTTP errors cancel private bodies; old-instance 404 is unavailable, never success',async()=>{
 for(const httpStatus of [403,404,409,500]){
  const {response,state}=streamResponse(['SYNTHETIC_PRIVATE_BODY'],{httpStatus,keepOpen:true});
  await assert.rejects(domain(async()=>response).requestShellUpdate('synthetic','stage',signal()),error=>{
   assert.equal(error.message,httpStatus===404?'SHELL_UNAVAILABLE':'SHELL_REQUEST_FAILED');
   assert.equal(error.message.includes('SYNTHETIC_PRIVATE_BODY'),false);return true;
  });
  assert.equal(state.cancelled,true);
 }
 await assert.rejects(domain(async()=>new Response(null,{status:204})).requestShellUpdate('synthetic','check',signal()),/SHELL_REQUEST_FAILED/);
});

// Like native-entry-client.test.mjs: actual hook code, synthetic React dispatcher.
// This executes event callbacks/lifecycle fences; it is not React DOM/browser evidence.
function harness(t){
 const slots=[],calls=[];let cursor=0,writes=0;
 let installation={status:'baseline',version:'bete1.0.0'};
 const react={
  useState(initial){const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{writes++;slots[i]=typeof value==='function'?value(slots[i]):value;}];},
  useRef(initial){const i=cursor++;return slots[i]??(slots[i]={current:initial});},
  useCallback(fn){return fn;},
  useEffect(fn,deps){const i=cursor++;if(!slots[i]||deps.some((d,n)=>!Object.is(d,slots[i].deps[n]))){slots[i]?.cleanup?.();slots[i]={deps:[...deps],cleanup:fn()};}},
 };
 const requestShellUpdate=(identity,action,abortSignal)=>new Promise((resolve,reject)=>calls.push({identity,action,signal:abortSignal,resolve,reject}));
 const requestShellInstallation=async()=>{if(installation===null)throw new Error('SYNTHETIC_INSTALLATION_UNAVAILABLE');return installation;};
 const hooks=load('../src/hooks/useShellUpdate.ts',{'react':react,'../domain/shell-update':{...domain(),requestShellUpdate,requestShellInstallation}});
 const {Panel}=load('../src/components/Panel.tsx',{'react/jsx-runtime':jsxRuntime});
 const {ShellUpdatePanel}=load('../src/components/ShellUpdatePanel.tsx',{'react/jsx-runtime':jsxRuntime,'./Panel':{Panel},'../hooks/useShellUpdate':hooks,'../data/mockData':load('../src/data/mockData.ts')});
 const close=()=>{for(const slot of slots)slot?.cleanup?.();};t.after(close);
 return {calls,get writes(){return writes;},close,setInstallation:value=>{installation=value;},
  render(identity='synthetic'){cursor=0;return hooks.useShellUpdate(identity);},
  panel(identity='synthetic'){cursor=0;return ShellUpdatePanel({identity});},
 };
}
function flatten(node,out=[]){
 if(node==null||typeof node==='boolean')return out;
 if(Array.isArray(node)){for(const child of node)flatten(child,out);return out;}
 if(typeof node!=='object')return out;
 if(typeof node.type==='function')return flatten(node.type(node.props),out);
 out.push(node);return flatten(node.props?.children,out);
}
const labels=['读取更新状态','检查 GitHub 更新','下载并校验（不安装）'];
const button=(tree,label)=>{const b=flatten(tree).find(n=>n.type==='button'&&n.props.children===label);assert.ok(b,'missing '+label);return b;};
const html=tree=>renderToStaticMarkup(tree);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const stagedNotes=tree=>flatten(tree).filter(n=>n.props?.role==='note');

test('actual React panel disables unauthenticated actions and even retained/direct handlers send no request',async t=>{
 const h=harness(t),tree=h.panel('');
 for(const label of labels){const b=button(tree,label);assert.equal(b.props.disabled,true);b.props.onClick();}
 await flush();assert.equal(h.calls.length,0);
 assert.equal(stagedNotes(tree).length,0);
 assert.ok(html(tree).includes('离线备用'));
});

test('panel check/stage handlers use actual hook and display exit-first, non-install instructions',async t=>{
 const h=harness(t);let tree=h.panel();
 assert.equal(h.calls.length,0);assert.equal(button(tree,labels[2]).props.disabled,true);
 button(tree,labels[1]).props.onClick();assert.equal(h.calls[0].action,'check');
 tree=h.panel();for(const label of labels)assert.equal(button(tree,label).props.disabled,true);
 button(tree,labels[1]).props.onClick();assert.equal(h.calls.length,1);
 h.calls[0].resolve(available());await flush();tree=h.panel();
 assert.ok(html(tree).includes('发现版本：bete1.0.1'));assert.equal(button(tree,labels[2]).props.disabled,false);
 button(tree,labels[2]).props.onClick();assert.equal(h.calls[1].action,'stage');
 h.calls[1].resolve(staged());await flush();tree=h.panel();
 const markup=html(tree);assert.ok(markup.includes('尚未安装'));assert.ok(markup.includes('先正常退出'));
 assert.equal(stagedNotes(tree).length,1);
 assert.ok(markup.includes('双击根目录 Update-Shell.bat'));assert.ok(markup.includes('输入目标版本确认'));
 assert.equal(button(tree,labels[2]).props.disabled,true);assert.deepEqual(h.calls.map(c=>c.action),['check','stage']);
});

for(const outcome of ['resolve','reject'])test('old identity '+outcome+' cannot write state, clear a newer pending gate, or reuse old callbacks',async t=>{
 const h=harness(t),old=h.render('old'),first=old.act('check');
 const current=h.render('new'),next=current.act('check');
 assert.equal(h.calls[0].signal.aborted,true);assert.equal(h.calls.length,2);
 const before=h.writes;
 h.calls[0][outcome](outcome==='resolve'?staged():new Error('SYNTHETIC_PRIVATE_DETAIL'));await first;
 assert.equal(h.writes,before);assert.equal(h.render('new').pending,true);assert.equal(h.render('new').status,null);assert.equal(h.render('new').failed,false);
 await old.act('stage');await h.render('new').act('check');assert.equal(h.calls.length,2);
 h.calls[1].resolve(available());await next;assert.deepEqual(h.render('new').status,available());assert.equal(h.render('new').pending,false);
});

for(const outcome of ['resolve','reject'])test('unmount fences late '+outcome+' and retained callbacks without any state writes',async t=>{
 const h=harness(t),old=h.render(),pending=old.act('check');h.close();
 assert.equal(h.calls[0].signal.aborted,true);const before=h.writes;
 h.calls[0][outcome](outcome==='resolve'?staged():new Error('SYNTHETIC_PRIVATE_DETAIL'));await pending;
 await old.act('check');await old.act('stage');assert.equal(h.writes,before);assert.equal(h.calls.length,1);
});

test('identity round trip invalidates old generation and removes staged guidance',async t=>{
 const h=harness(t),old=h.render('alpha'),p=old.act('check');h.calls[0].resolve(staged());await p;
 assert.equal(stagedNotes(h.panel('alpha')).length,1);
 for(const identity of ['beta','alpha']){
  const tree=h.panel(identity);assert.equal(stagedNotes(tree).length,0);
  assert.equal(html(tree).includes('更新包已下载并校验'),false);
  assert.ok(html(tree).includes('离线备用'));
 }
 await old.act('stage');assert.equal(h.calls.length,1);
});

test('actual hook/panel distinguish old-instance 404 and hide raw diagnostics without retries',async t=>{
 for(const message of ['SHELL_UNAVAILABLE','SYNTHETIC_PRIVATE_DETAIL /private/token']){
  const h=harness(t),p=h.render().act('check');h.calls[0].reject(new Error(message));await p;
  const markup=html(h.panel());assert.ok(markup.includes('role="alert"'));
  assert.ok(markup.includes(message==='SHELL_UNAVAILABLE'?'当前实例没有接通此更新协议':'请求未确认'));
  assert.equal(markup.includes('SYNTHETIC_PRIVATE_DETAIL'),false);assert.equal(markup.includes('/private/token'),false);
  assert.equal(markup.includes('尚未安装'),false);assert.equal(h.calls.length,1);h.close();
 }
});
test('panel and direct stage handlers refuse unknown, unconfirmed, recovery and mismatched installations',async t=>{
 for(const installation of [null,{status:'unknown',version:null},{status:'awaiting-start',version:'bete1.0.0'},{status:'control-ready',version:'bete1.0.0'},{status:'recovery-required',version:null},{status:'baseline',version:'bete9.0.0'}]){
  const h=harness(t);h.setInstallation(installation);const pending=h.render().act('check');h.calls[0].resolve(available());await pending;
  const tree=h.panel();assert.equal(button(tree,labels[2]).props.disabled,true);assert.ok(html(tree).includes('才能下载新包'));
  button(tree,labels[2]).props.onClick();await h.render().act('stage');assert.equal(h.calls.length,1);h.close();
 }
});
test('panel explains allowlisted update failures without using raw reason text',async t=>{
 const h=harness(t),pending=h.render().act('check');h.calls[0].resolve(status('failed',{reason:'SHELL_HASH_MISMATCH'}));await pending;
 const markup=html(h.panel());assert.ok(markup.includes('包字节与可信发布摘要不一致'));assert.ok(markup.includes('role="alert"'));assert.equal(markup.includes('SHELL_HASH_MISMATCH'),false);
});
test('automatic checking is explicit and scoped to the current identity',t=>{
 const h=harness(t);let tree=h.panel();
 const checkbox=value=>flatten(value).find(node=>node.type==='input'&&node.props.type==='checkbox');
 assert.equal(checkbox(tree).props.checked,false);assert.equal(h.calls.length,0);
 checkbox(tree).props.onChange({currentTarget:{checked:true}});tree=h.panel();assert.equal(checkbox(tree).props.checked,true);
 tree=h.panel('new');assert.equal(checkbox(tree).props.checked,false);assert.equal(h.calls.length,0);
 tree=h.panel('');assert.equal(checkbox(tree).props.disabled,true);h.close();
});
