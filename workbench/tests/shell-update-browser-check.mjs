// OPT-IN ONLY, after the director approves this precise build/browser batch:
// SHELL_UPDATE_BROWSER_APPROVED=1 node tests/shell-update-browser-check.mjs
// Compiles the actual App/SettingsPage to owned scratch (never existing dist),
// then uses real Chrome/CDP + native fetch + real startControlServer routes.
// shellUpdates is synthetic: no GitHub, downloads, installation, Hermes or model.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {isAbsolute,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {startControlServer} from '../scripts/control-server.mjs';
import {createCdpClient,closeOwnedBrowser,waitUntil,chromeEnvironment,createChromeTempRoot} from './s1-browser-driver.mjs';

if(process.env.SHELL_UPDATE_BROWSER_APPROVED!=='1')throw new Error('EXPLICIT_BROWSER_BATCH_APPROVAL_REQUIRED');
// No fallback to /tmp: configure the active profile scratch before opting in.
const scratch=process.env.TMPDIR;
if(!scratch||!isAbsolute(scratch)||resolve(tmpdir())!==resolve(scratch)||resolve(scratch)==='/tmp')throw new Error('PROFILE_SCRATCH_REQUIRED');
const workbench=fileURLToPath(new URL('../',import.meta.url));
const labels=['读取更新状态','检查 GitHub 更新','下载并校验（不安装）'];
const secret='SYNTHETIC_PRIVATE_EXCEPTION_TOKEN_PATH';
const checks=[],network=[],requests=[],services=[];
let root,temp,profile,assets,service,chrome,client,session,stage='setup',failure=null,cleaned=true;
let diagnosticRoot,chromeStderr='',stderrTruncated=false,errorCode=null;
const milestones=[],chromeExit={code:null,signal:null,closed:false};
const mark=value=>{stage=value;milestones.push({stage:value,at:Date.now()});};
let statusCalls=0,checkCalls=0,stageCalls=0,closeCalls=0,managedStarts=0;
let diagnosticHttpCalls=0;
let mode='available',releaseCheck,releaseStage;
const idle=()=>({phase:'idle',currentVersion:'bete1.0.0',latestVersion:null,reason:null});
const available=()=>({...idle(),phase:'available',latestVersion:'bete1.0.1'});
let snapshot=idle();
const shellUpdates={
 status(){statusCalls++;return {...snapshot};},
 async installation(){return {status:'baseline',version:'bete1.0.0'};},
 async check(){
  checkCalls++;
  if(mode==='throw')throw new Error(secret);
  if(mode==='held')await new Promise(resolve=>{releaseCheck=resolve;});
  snapshot=mode==='no-release'?{...idle(),phase:'no-release'}:mode==='failed'?{...idle(),phase:'failed',reason:'SHELL_HASH_MISMATCH'}:available();
  // Actual HTTP projection must discard unknown/private adapter fields.
  return {...snapshot,privateDetail:secret};
 },
 async stage(){
  stageCalls++;assert.equal(snapshot.phase,'available');
  await new Promise(resolve=>{releaseStage=resolve;});
  snapshot={...available(),phase:'staged'};return {...snapshot};
 },
 close(){closeCalls++;releaseCheck?.();releaseStage?.();},
};
const controller=new AbortController();
const timer=setTimeout(()=>{controller.abort();releaseCheck?.();releaseStage?.();client?.close('BROWSER_TIMEOUT');},120000);
const send=(method,params={},sid=session)=>client.send(method,params,sid);
const evaluate=async expression=>{
 const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
 if(result.exceptionDetails)throw new Error('PAGE_FAILED');return result.result.value;
};
const wait=expression=>waitUntil(()=>evaluate(expression),{signal:controller.signal});
const button=text=>`[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&b.textContent===${JSON.stringify(text)})`;
async function click(text){await wait(`!!(${button(text)})&&!(${button(text)}).disabled`);await evaluate(`(${button(text)}).click()`);}
async function navigate(path){
 await evaluate(`location.hash=${JSON.stringify('#'+path)}`);
 await wait(`location.hash===${JSON.stringify('#'+path)}`);
}
const hasText=text=>`document.body.innerText.includes(${JSON.stringify(text)})`;
async function allDisabled(){for(const label of labels)assert.equal(await evaluate(`!!(${button(label)})&&(${button(label)}).disabled`),true,label);}
async function noPrivateText(){assert.equal(await evaluate(hasText(secret)),false);}
async function authenticate(target){
 await send('Page.navigate',{url:target.origin+'/#/chat/live?control='+encodeURIComponent(target.token)});
 await click('读取服务状态');await wait(hasText('本管理器没有运行实例'));
 await navigate('/settings');await wait(`!!(${button(labels[0])})`);
}
async function server(options={}){
 const result=await startControlServer({assets,startInstance:async()=>{managedStarts++;throw new Error('FORBIDDEN_HERMES_START');},...options});
 services.push(result);return result;
}
try{
 stage='compile-current-settings-page';
 root=await mkdtemp(join(scratch,'su-'));assets=join(root,'assets');
 // Both Chrome HOME/profile and singleton socket temp get short roots directly
 // beneath profile scratch. Do not nest temp under evidence/build directories.
 profile=await mkdtemp(join(scratch,'c-'));temp=await createChromeTempRoot();
 await mkdir(assets);
 const {build}=await import('vite');
 await build({root:workbench,configFile:false,base:'./',logLevel:'silent',
  cacheDir:join(root,'vite-cache'),build:{outDir:assets,emptyOutDir:true,write:true}});
 checks.push('fresh-production-app-including-settings-compiled-to-scratch');
 service=await server({shellUpdates});
 diagnosticRoot=await mkdtemp(join(scratch,'su-diag-'));mark('chrome-spawn');
 chrome=spawn(process.env.CHROME_BIN??'/usr/bin/google-chrome',[
  '--headless=new','--remote-debugging-pipe','--no-first-run','--no-default-browser-check',
  '--disable-background-networking','--disable-component-update','--disable-sync',
  '--disable-extensions','--disable-default-apps','--disable-breakpad','--no-proxy-server',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',`--user-data-dir=${profile}`,'about:blank',
 ],{env:chromeEnvironment(profile,temp),stdio:['ignore','ignore','pipe','pipe','pipe']});
 chrome.stderr.on('data',chunk=>{const text=chunk.toString();if(chromeStderr.length+text.length>32768)stderrTruncated=true;chromeStderr+=(text.slice(0,Math.max(0,32768-chromeStderr.length)));});
 client=createCdpClient(chrome.stdio[3],chrome.stdio[4],{onEvent:message=>{
  if(!['Network.responseReceived','Network.requestWillBeSent'].includes(message.method))return;
  const value=message.params.response??message.params.request;
  let url;try{url=new URL(value.url);}catch{return;}
  if(!services.some(s=>s.origin===url.origin)||!url.pathname.startsWith('/api/'))return;
  // Never retain headers, tokens, request bodies, full URLs or exception text.
  if(message.method==='Network.responseReceived')network.push({path:url.pathname,status:value.status,id:message.params.requestId});
  else requests.push({path:url.pathname,method:value.method,hasQuery:Boolean(url.search),hasBody:Boolean(value.hasPostData||value.postData)});
 }});
 chrome.once('error',()=>client.close('BROWSER_FAILED'));chrome.once('close',(code,signal)=>{Object.assign(chromeExit,{code,signal,closed:true});client.close('BROWSER_CLOSED');});
 mark('chrome-create-target');
 const target=await send('Target.createTarget',{url:'about:blank'},null);
 mark('chrome-attach-target');
 session=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},null)).sessionId;
 mark('chrome-enable-page');await send('Page.enable');
 mark('chrome-enable-runtime');await send('Runtime.enable');
 mark('chrome-enable-network');await send('Network.enable');
 mark('chrome-install-init-script');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.__shellNativeFetch=window.fetch;'});
 mark('chrome-navigate-app');
 await send('Page.navigate',{url:service.origin+'/#/chat/live?control='+encodeURIComponent(service.token)});
 mark('chrome-wait-app');
 await wait(`!!(${button('读取服务状态')})`);
 stage='unauthenticated';await navigate('/settings');await wait(`!!(${button(labels[0])})`);
 await allDisabled();for(const label of labels)await evaluate(`(${button(label)}).click()`);
 assert.equal(statusCalls+checkCalls+stageCalls,0);
 assert.equal(requests.some(r=>r.path.startsWith('/api/shell-update/')),false);
 checks.push('unauthenticated-settings-disabled-no-shell-request');
 await navigate('/chat/live');await click('读取服务状态');await wait(hasText('本管理器没有运行实例'));
 await navigate('/settings');await click(labels[0]);await wait(hasText('当前版本：bete1.0.0'));
 assert.equal(statusCalls,1);assert.equal(checkCalls,0);assert.equal(stageCalls,0);
 stage='check';mode='held';await click(labels[1]);
 await waitUntil(()=>Boolean(releaseCheck),{signal:controller.signal});await wait(hasText('正在处理，请勿重复操作'));
 await allDisabled();await evaluate(`(${button(labels[1])}).click()`);assert.equal(checkCalls,1);
 releaseCheck();await wait(hasText('发现版本：bete1.0.1'));
 assert.equal(await evaluate(`(${button(labels[2])}).disabled`),false);await noPrivateText();
 checks.push('explicit-check-real-http-pending-gate-and-available-version');
 stage='stage';await click(labels[2]);await waitUntil(()=>Boolean(releaseStage),{signal:controller.signal});
 await allDisabled();assert.equal(stageCalls,1);releaseStage();
 await wait(hasText('更新包已下载并校验，尚未安装'));
 for(const text of ['先正常退出此 U 盘','双击根目录 Update-Shell.bat','输入目标版本确认','安装前仍需联网重核来源','P2-Workbench.bat'])assert.equal(await evaluate(hasText(text)),true);
 assert.equal(await evaluate(`(${button(labels[2])}).disabled`),true);
 assert.equal(managedStarts,0);checks.push('staged-is-not-installed-exit-first-root-batch-guidance');
 stage='no-release';mode='no-release';await click(labels[1]);await wait(hasText('未找到符合来源与版本要求的更新'));
 assert.equal(await evaluate(hasText('双击根目录 Update-Shell.bat')),false);
 assert.equal(await evaluate(`(${button(labels[2])}).disabled`),true);checks.push('no-release-not-staged');
 stage='fixed-failure';mode='failed';await click(labels[1]);await wait(hasText('更新检查或下载失败，原安装未替换'));
 assert.equal(await evaluate(`(${button(labels[2])}).disabled`),true);await noPrivateText();
 stage='private-failure';mode='throw';const beforeError=checkCalls;await click(labels[1]);
 await wait(hasText('请求未确认，请读取状态后再决定是否继续'));
 assert.equal(checkCalls,beforeError+1);assert.equal(stageCalls,1);await noPrivateText();
 assert.equal(await evaluate(hasText('双击根目录 Update-Shell.bat')),false);
 const errorReply=network.findLast(n=>n.path==='/api/shell-update/check'&&n.status===409);
 assert.ok(errorReply);checks.push('browser-adapter-failure-shows-generic-error-without-retry');
 // The production client deliberately cancels error bodies. Do not require CDP
 // to retain such a body, or weaken cancellation just for the test. Verify the
 // real route's fixed error projection via ONE separately counted loopback call.
 // This is not the body of the original browser request and not an app retry.
 stage='private-failure-http-projection';diagnosticHttpCalls++;
 const diagnosticReply=await fetch(service.origin+'/api/shell-update/check',{method:'POST',headers:{Origin:service.origin,Authorization:'Bearer '+service.token},redirect:'error',signal:AbortSignal.timeout(3000)});
 assert.equal(diagnosticReply.status,409);
 assert.deepEqual(await diagnosticReply.json(),{error:'SHELL_UPDATE_FAILED'});
 assert.equal(checkCalls,beforeError+2);assert.equal(diagnosticHttpCalls,1);
 checks.push('separate-loopback-error-projection-is-fixed-and-private-free');
 stage='invalid-credential';await navigate('/chat/live');
 await evaluate(`(()=>{const input=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('临时管理令牌')).querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'synthetic-invalid-token');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await click('读取服务状态');await wait(hasText('管理认证或来源校验被拒绝'));
 await navigate('/settings');await wait(`!!(${button(labels[0])})`);await allDisabled();
 const beforeRevoked={statusCalls,checkCalls,stageCalls,requests:requests.length};
 for(const label of labels)await evaluate(`(${button(label)}).click()`);
 assert.deepEqual({statusCalls,checkCalls,stageCalls,requests:requests.length},beforeRevoked);
 assert.equal(await evaluate(hasText('请求未确认')),false);assert.equal(await evaluate(hasText('双击根目录 Update-Shell.bat')),false);
 assert.ok(network.some(n=>n.path==='/api/status'&&n.status===403));checks.push('revoked-management-identity-no-operations-or-stale-guidance');
 stage='old-instance-404';const legacy=await server();await authenticate(legacy);await click(labels[1]);
 await wait(hasText('当前实例没有接通此更新协议'));
 assert.equal(await evaluate(`(${button(labels[2])}).disabled`),true);
 assert.equal(await evaluate(hasText('尚未安装')),false);
 assert.ok(network.some(n=>n.path==='/api/shell-update/check'&&n.status===404));
 checks.push('legacy-missing-protocol-is-unavailable-not-success');
 assert.equal(await evaluate('window.fetch===window.__shellNativeFetch'),true);
 const shellRequests=requests.filter(r=>r.path.startsWith('/api/shell-update/'));
 assert.ok(shellRequests.some(r=>r.path==='/api/shell-update/status'));
 assert.ok(shellRequests.some(r=>r.path==='/api/shell-update/stage'));
 for(const r of shellRequests){assert.equal(r.hasQuery,false);assert.equal(r.hasBody,false);assert.equal(r.method,/\/(status|installation)$/.test(r.path)?'GET':'POST');}
 assert.equal(requests.some(r=>['/api/start','/api/native-entry/cli/start','/api/native-entry/dashboard/start'].includes(r.path)),false);
 assert.equal(managedStarts,0);assert.equal(stageCalls,1);await noPrivateText();
 checks.push('native-fetch-fixed-bodyless-routes-no-hermes-or-installer');
}catch(error){failure=stage;errorCode=new Set(['CDP_TIMEOUT','CDP_CLOSED','CDP_REJECTED','CDP_PROTOCOL','BROWSER_FAILED','BROWSER_CLOSED','BROWSER_TIMEOUT','UI_WAIT_TIMEOUT','PAGE_FAILED']).has(error?.message)?error.message:'CHECK_FAILED';}
finally{
 clearTimeout(timer);releaseCheck?.();releaseStage?.();
 try{await closeOwnedBrowser(chrome,()=>send('Browser.close',{},null));}catch{cleaned=false;}
 client?.close();
 // Keep bounded raw stderr only in this owned local diagnostic directory. Never
 // put it or private browser URLs into the public JSON evidence projection.
 if(diagnosticRoot)try{await writeFile(join(diagnosticRoot,'chrome.stderr.log'),chromeStderr,{flag:'wx',mode:0o600});}catch{cleaned=false;}
 for(const target of services){
  try{
   await target.close();
   try{await fetch(target.origin+'/',{signal:AbortSignal.timeout(1000)});cleaned=false;}
   catch(error){if(error.name==='TimeoutError')cleaned=false;}
  }catch{cleaned=false;}
 }
 if(service&&closeCalls!==1)cleaned=false;
 // Retain owned scratch if shutdown cannot be confirmed; no global process kills.
 if(cleaned)for(const path of [root,profile,temp])if(path)try{await rm(path,{recursive:true,force:true});}catch{cleaned=false;}
}
console.log(JSON.stringify({methodVersion:3,status:failure||!cleaned?'failed':'passed',failure,errorCode,checks,milestones,chromeExit,diagnosticRoot,stderrTruncated,diagnosticHttpCalls,
 network:network.map(({path,status})=>({path,status})),statusCalls,checkCalls,stageCalls,closeCalls,managedStarts,cleaned,
 syntheticShellUpdates:true,githubRequests:false,installerExecuted:false,hermesModelExecuted:false}));
process.exitCode=failure||!cleaned?1:0;
