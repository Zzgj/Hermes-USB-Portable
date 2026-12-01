// Run only with the verified Electron binary. Synthetic installer, real window.
import {app,BrowserWindow,session,screen} from 'electron';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {bootDesktop} from '../installer-desktop/host.mjs';
import {startInstallerGui} from '../scripts/installer-gui-server.mjs';
if(process.env.INSTALLER_DESKTOP_APPROVED!=='1')throw new Error('DESKTOP_APPROVAL_REQUIRED');
const output=process.env.INSTALLER_DESKTOP_OUTPUT;if(!output)throw new Error('OUTPUT_REQUIRED');
mkdirSync(output,{recursive:false});mkdirSync(join(output,'profile-parent'));
app.setPath('appData',join(output,'profile-parent'));
const result={kind:'real-electron-window-synthetic-installer-not-windows',electron:process.versions.electron,checks:[],error:null,closed:false};
// Ozone headless reports a 1px virtual display; fixture supplies monitor bounds,
// not a substitute BrowserWindow, renderer or installation result.
const fixtureScreen={getPrimaryDisplay:()=>({workAreaSize:{width:1280,height:900}})};
let desktop,release,calls=0,notices=0;
const wait=async fn=>{const until=Date.now()+20000;while(Date.now()<until){if(await fn())return;await new Promise(r=>setTimeout(r,30));}throw new Error('DESKTOP_WAIT_TIMEOUT');};
app.on('will-quit',()=>{
 result.closed=desktop?.lifecycle.canExit===true;
 if(!result.closed)result.error??='DESKTOP_EXIT_UNCONFIRMED';
 writeFileSync(join(output,'result.json'),JSON.stringify(result,null,2));
 if(result.error)app.exit(1);
});
async function run(){try{
 desktop=await bootDesktop({app,BrowserWindow,session,screen:fixtureScreen,dialog:{showMessageBox:async()=>{notices++;return {response:0};},showErrorBox:()=>{notices++;}}},{packageRoot:fileURLToPath(new URL('../../',import.meta.url)),startService:options=>startInstallerGui({...options,platform:'win32',install:async(_options,{event})=>{
  calls++;event({step:'runtime-copy',state:'progress',measurement:{unit:'files',current:20,total:40}});
  await new Promise(r=>{release=r;});event({step:'readback',state:'completed'});
  return {status:'prepared-not-accepted'};
 }})});
 assert.ok(desktop.window);const page=desktop.window.webContents;
 const evaluate=expression=>page.executeJavaScript(expression);
 const capture=async name=>{try{const image=await page.capturePage();if(image.isEmpty()||image.getSize().width<100)throw new Error('EMPTY_CAPTURE');writeFileSync(join(output,name),image.toPNG());}catch{result.screenshotUnavailable='HEADLESS_CAPTURE_UNAVAILABLE';}};
 await wait(()=>evaluate("document.getElementById('connection')?.textContent==='实时连接'"));
 assert.equal(calls,0);assert.equal(await evaluate('typeof require'),'undefined');
 const prefs=page.getLastWebPreferences();assert.equal(prefs.sandbox,true);assert.equal(prefs.nodeIntegration,false);assert.equal(prefs.contextIsolation,true);
 result.checks.push('real-desktop-window-sandboxed-renderer-no-node-no-install-on-open');
 await evaluate("document.getElementById('page-title').textContent='独立桌面窗口 · 合成验证（非Windows安装）';");
 await capture('desktop-idle.png');
 await evaluate("document.getElementById('target').value='G:\\\\Hermes-Test-Desktop';document.getElementById('consent').checked=true;document.getElementById('start').click();");
 await wait(()=>evaluate("document.getElementById('measurement').textContent.includes('20 / 40')"));assert.equal(calls,1);
 desktop.window.close();await wait(()=>notices>0);assert.equal(desktop.window.isDestroyed(),false);assert.equal(desktop.lifecycle.canExit,false);
 result.checks.push('actual-window-close-is-refused-during-installation');
 const reloaded=once(page,'did-finish-load');page.reload();await reloaded;
 await wait(()=>evaluate("document.getElementById('measurement')?.textContent.includes('20 / 40')"));assert.equal(calls,1);
 result.checks.push('real-window-reload-preserves-auth-and-does-not-resubmit');
 await evaluate("document.getElementById('page-title').textContent='独立桌面窗口 · 合成验证（非Windows安装）';");
 await capture('desktop-progress.png');
 release();await wait(()=>evaluate("document.getElementById('current-title').textContent==='安装组装完成'"));
 result.checks.push('real-local-service-result-reaches-desktop-page');
 await desktop.lifecycle.requestClose();
}catch(error){
 result.error=error.message;process.exitCode=1;release?.();
 if(desktop?.service){try{await wait(async()=>{try{await desktop.service.close();return true;}catch{return false;}});}catch{app.exit(1);}}
 else{writeFileSync(join(output,'result.json'),JSON.stringify(result,null,2));app.exit(1);}
}}
void run();
