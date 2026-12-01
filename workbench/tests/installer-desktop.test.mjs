import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {allowedDesktopUrl,desktopWebPreferences,createDesktopLifecycle} from '../installer-desktop/policy.mjs';
import {startInstallerGui} from '../scripts/installer-gui-server.mjs';
const origin='http://127.0.0.1:32100';
test('desktop renderer has no Node, webview, mixed content or developer privileges',()=>{
 for(const flag of ['nodeIntegration','nodeIntegrationInWorker','nodeIntegrationInSubFrames','webviewTag','devTools','allowRunningInsecureContent'])assert.equal(desktopWebPreferences[flag],false);
 for(const flag of ['contextIsolation','sandbox','webSecurity'])assert.equal(desktopWebPreferences[flag],true);
});
test('desktop network and navigation remain within exact local routes',()=>{
 for(const path of ['/','/app.mjs','/style.css','/api/state','/api/start','/api/close'])assert.equal(allowedDesktopUrl(origin+path,origin),true);
 assert.equal(allowedDesktopUrl(origin+'/#token=abc',origin,true),true);
 for(const value of ['https://example.invalid','file:///etc/passwd','javascript:alert(1)','http://localhost:32100/','http://127.0.0.1:32101/',origin+'/other',origin+'/?token=abc','http://x:y@127.0.0.1:32100/'])assert.equal(allowedDesktopUrl(value,origin),false);
 assert.equal(allowedDesktopUrl(origin+'/api/start',origin,true),false);
});
test('desktop closure waits for confirmed service shutdown and coalesces requests',async()=>{
 let confirm,release,calls=0,exits=0;
 const closed=new Promise(r=>{confirm=r;});
 const operation=new Promise(r=>{release=r;});
 const lifecycle=createDesktopLifecycle({closed,close:async()=>{calls++;await operation;}},{exit:()=>{exits++;},notice:()=>assert.fail('unexpected notice')});
 const first=lifecycle.requestClose(),second=lifecycle.requestClose();assert.equal(first,second);
 await Promise.resolve();assert.equal(calls,1);assert.equal(lifecycle.canExit,false);
 release();await Promise.resolve();assert.equal(exits,0);
 confirm();assert.equal(await first,true);await lifecycle.settled;
 assert.equal(lifecycle.canExit,true);assert.equal(exits,1);
});
test('busy or unconfirmed shutdown never becomes permission to quit',async()=>{
 const notices=[];let exits=0;
 const service={closed:new Promise(()=>{}),close:async()=>{throw new Error('GUI_BUSY');}};
 const lifecycle=createDesktopLifecycle(service,{exit:()=>{exits++;},notice:x=>notices.push(x)});
 assert.equal(await lifecycle.requestClose(),false);assert.deepEqual(notices,['busy']);assert.equal(exits,0);assert.equal(lifecycle.canExit,false);
 service.close=async()=>{throw new Error('PRIVATE_FAILURE');};
 assert.equal(await lifecycle.requestClose(),false);assert.deepEqual(notices,['busy','close-error']);assert.equal(exits,0);
});
test('real GUI close contract resolves once after listener stops',async()=>{
 const service=await startInstallerGui({packageRoot:fileURLToPath(new URL('../../',import.meta.url))});
 let events=0;service.closed.then(()=>{events++;});
 assert.equal((await fetch(service.origin+'/')).status,200);
 await Promise.all([service.close(),service.close()]);await service.closed;
 assert.equal(events,1);await assert.rejects(fetch(service.origin+'/'));await service.close();
});
