// Explicitly synthetic browser acceptance: real page + HTTP, no installation.
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {startInstallerGui} from '../scripts/installer-gui-server.mjs';
import {createCdpClient,closeOwnedBrowser,waitUntil,chromeEnvironment,createChromeTempRoot} from './s1-browser-driver.mjs';
if(process.env.INSTALLER_GUI_BROWSER_APPROVED!=='1')throw new Error('BROWSER_APPROVAL_REQUIRED');
const output=process.env.INSTALLER_GUI_BROWSER_OUTPUT;
if(!output)throw new Error('OUTPUT_REQUIRED');
await mkdir(output,{recursive:false});
const checks=[];let service,chrome,client,session,release,emit,stage='setup',calls=0,error=null,cleaned=true,stderr='',blockedFailures=0;
let firstFinished;
const firstDone=new Promise(r=>{firstFinished=r;});
const send=(method,params={})=>client.send(method,params,session);
const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error('PAGE_EVALUATION_FAILED');return r.result.value;};
const wait=expression=>waitUntil(()=>evaluate(expression),{timeoutMs:18000});
try{
 const profile=await mkdtemp(join(tmpdir(),'gui-chrome-')),temp=await createChromeTempRoot();
 service=await startInstallerGui({packageRoot:fileURLToPath(new URL('../../',import.meta.url)),platform:'win32',install:async(options,{event})=>{
  calls++;emit=event;
  if(calls===1){
   event({step:'package-verify',state:'completed'});event({step:'workspace-create',state:'completed'});
   event({step:'runtime-copy',state:'started'});event({step:'runtime-copy',state:'progress',measurement:{unit:'files',current:300,total:600}});
   await new Promise(r=>{release=r;});firstFinished();
   throw Object.assign(new Error('SYNTHETIC_PRIVATE_STDERR'),{diagnostic:{step:'python-dependencies',reason:'DEPENDENCY_LOCK_MISMATCH',exitCode:1,commandTreeExited:true},treeExited:true,recoveryState:'resumable',work:'G:\\.hermes-online-SYNTHETIC'});
  }
  assert.equal(options.resumeWork,'G:\\.hermes-online-SYNTHETIC');
  event({step:'readback',state:'completed'});return {status:'prepared-not-accepted',work:options.resumeWork};
 }});
 stage='chrome-spawn';
 chrome=spawn(process.env.CHROME_BIN||'/usr/bin/google-chrome',['--headless=new','--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-default-apps','--disable-breakpad','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--user-data-dir='+profile,'about:blank'],{env:chromeEnvironment(profile,temp),stdio:['ignore','ignore','pipe','pipe','pipe']});
 chrome.stderr.on('data',chunk=>{stderr+=(chunk.toString().slice(0,Math.max(0,16384-stderr.length)));});
 client=createCdpClient(chrome.stdio[3],chrome.stdio[4],{timeoutMs:30000,onEvent:message=>{if(message.method==='Network.loadingFailed'&&message.params.blockedReason)blockedFailures++;}});
 chrome.on('error',()=>client.close('CHROME_FAILED'));chrome.on('close',()=>client.close('CHROME_CLOSED'));
 stage='chrome-create-target';
 const target=await client.send('Target.createTarget',{url:'about:blank'});
 stage='chrome-attach-target';
 session=(await client.send('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1120,deviceScaleFactor:1,mobile:false});
 stage='page-load';await send('Page.navigate',{url:service.url});
 await wait("document.getElementById('connection')?.textContent==='实时连接'");
 assert.equal(calls,0);assert.equal(await evaluate('location.hash'),'');checks.push('real-page-authenticated-no-install-on-load-fragment-cleared');
 // Screenshot label is test-only; never present synthetic progress as real install.
 await evaluate("document.title='合成浏览器验证 — 非真实安装'; document.getElementById('page-title').textContent='图形安装向导 · 合成验证（非实机）';");
 await writeFile(join(output,'idle.png'),Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'));
 stage='submit';await evaluate("document.getElementById('target').value='G:\\\\Hermes-Test-GUI'; document.getElementById('consent').checked=true;document.getElementById('start').click();");
 await wait("document.getElementById('measurement').textContent.includes('300 / 600')");assert.equal(calls,1);
 assert.equal(await evaluate("document.querySelectorAll('#stages .stage-track').length"),8);
 assert.equal(await evaluate("document.querySelectorAll('#stages .stage-track')[1].getAttribute('aria-valuenow')"),'50');
 assert.equal(await evaluate("document.getElementById('start').disabled"),true);assert.equal(await evaluate("document.getElementById('close').disabled"),true);
 checks.push('form-submits-once-real-file-counts-and-running-action-gates');
 await writeFile(join(output,'progress.png'),Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'));
 stage='unknown-total';emit({step:'python-dependencies',state:'started'});
 await wait("document.getElementById('current-title').textContent==='下载并安装 Python 依赖'");
 assert.equal(await evaluate("document.getElementById('current-track').hasAttribute('aria-valuenow')"),false);checks.push('unknown-total-is-indeterminate-not-a-fabricated-percentage');
 assert.equal(await evaluate("document.querySelectorAll('#stages .stage-track')[4].hasAttribute('aria-valuenow')"),false);
 stage='reload';await send('Page.reload');await wait("document.getElementById('current-title')?.textContent==='下载并安装 Python 依赖'");assert.equal(calls,1);checks.push('reload-recovers-session-without-resubmitting');
 stage='disconnect';await send('Network.setBlockedURLs',{urls:[service.origin+'/api/state']});
 await wait("document.getElementById('connection').textContent.includes('连接中断')");assert.equal(await evaluate("document.getElementById('start').disabled"),true);
 assert.equal(calls,1);assert.ok(blockedFailures>0);checks.push('blocked-state-request-shows-unknown-not-stopped-and-disables-actions');
 assert.equal(await evaluate("document.querySelectorAll('.indeterminate').length"),0);
 await send('Network.setBlockedURLs',{urls:[]});
 await wait("document.getElementById('connection').textContent==='实时连接'");
 stage='failure';release();await wait("document.getElementById('result-detail').textContent.includes('DEPENDENCY_LOCK_MISMATCH')");
 assert.equal(await evaluate("document.body.innerText.includes('SYNTHETIC_PRIVATE_STDERR')"),false);assert.equal(await evaluate("document.getElementById('resume-button').hidden"),false);
 checks.push('sanitized-failure-and-explicit-resume-eligibility');
 stage='resume';await evaluate("document.getElementById('resume-button').click();");
 assert.equal(await evaluate("document.getElementById('consent').checked"),false);
 await evaluate("document.getElementById('consent').checked=true;document.getElementById('start').click();");
 await wait("document.getElementById('current-title').textContent==='安装组装完成'");assert.equal(calls,2);checks.push('resume-requires-new-consent-and-binds-original-work');
 stage='responsive';await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await evaluate("document.getElementById('page-title').textContent='图形安装向导 · 合成验证（非实机）';");
 assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),true);checks.push('mobile-layout-no-horizontal-overflow');
 await writeFile(join(output,'mobile.png'),Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'));
 stage='close';await evaluate("document.getElementById('close').click();");await wait("document.getElementById('connection').textContent==='安装器已关闭'");checks.push('idle-ui-close-stops-owned-server');
}catch(e){
 error=e.message;process.exitCode=1;
 if(session)try{await writeFile(join(output,'failure-page.txt'),String(await evaluate('document.body.innerText')).slice(0,30000));}catch{}
}
finally{
 release?.();
 if(calls===1)await firstDone;
 // Allow only the owned synthetic operation to settle before service shutdown.
 if(service){for(let n=0;n<100;n++){try{await service.close();break;}catch{await new Promise(r=>setTimeout(r,10));if(n===99)cleaned=false;}}}
 if(chrome)try{await closeOwnedBrowser(chrome,()=>client.send('Browser.close'));}catch{cleaned=false;process.exitCode=1;}
 client?.close();
 const result={kind:'synthetic-browser-not-windows-installation',stage,checks,calls,error,cleaned};
 await writeFile(join(output,'result.json'),JSON.stringify(result,null,2));
 if(error)await writeFile(join(output,'chrome-stderr.log'),stderr);
 console.log(JSON.stringify(result));
}
