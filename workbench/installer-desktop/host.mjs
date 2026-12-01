import {mkdirSync} from 'node:fs';
import {createHash,randomBytes} from 'node:crypto';
import {join,resolve} from 'node:path';
import {allowedDesktopUrl,desktopWebPreferences,createDesktopLifecycle} from './policy.mjs';

// Electron is supplied by the entry point, never exposed to the web page.
export async function bootDesktop({app,BrowserWindow,session,dialog,screen},{packageRoot,startService}){
 let window=null,service=null,lifecycle=null,fatalExit=false,noticePending=false;
 const focus=()=>{if(window&&!window.isDestroyed()){if(window.isMinimized())window.restore();window.show();window.focus();}};
 async function notice(kind){
  if(noticePending)return;noticePending=true;
  try{
   const message=kind==='busy'?'安装仍在运行，不能关闭安装器。请等待本次操作结束；不会强杀进程或删除锁。':'未确认安装服务已退出。请保留现场，不要重复安装或删除锁。';
   const options={type:'warning',title:'Hermes 安装向导',message,buttons:['保留安装窗口'],noLink:true};
   if(window&&!window.isDestroyed())await dialog.showMessageBox(window,options);
   else dialog.showErrorBox(options.title,message);
  }finally{noticePending=false;}
 }
 app.setName('Hermes Portable Installer');
 // Application-specific machine-local lock directory, not an existing Hermes
 // profile. Each package location has its own single-instance identity.
 const key=createHash('sha256').update(resolve(packageRoot)).digest('hex').slice(0,24);
 const profile=join(app.getPath('appData'),'HermesPortableInstaller',key);
 mkdirSync(profile,{recursive:true,mode:0o700});app.setPath('userData',profile);
 app.enableSandbox();
 if(!app.requestSingleInstanceLock()){fatalExit=true;app.quit();return {secondary:true};}
 app.on('second-instance',focus);
 app.on('before-quit',event=>{
  if(fatalExit||lifecycle?.canExit)return;
  event.preventDefault();if(lifecycle)void lifecycle.requestClose();
 });
 app.on('window-all-closed',()=>{if(fatalExit||lifecycle?.canExit)app.quit();});
 try{
  await app.whenReady();
  service=await startService({packageRoot});
  lifecycle=createDesktopLifecycle(service,{exit:()=>app.quit(),notice:kind=>{void notice(kind);}});
  const partition=session.fromPartition('installer-'+randomBytes(16).toString('hex'),{cache:false});
  partition.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  partition.setPermissionCheckHandler(()=>false);
  partition.on('will-download',event=>event.preventDefault());
  partition.webRequest.onBeforeRequest((details,callback)=>callback({cancel:!allowedDesktopUrl(details.url,service.origin)}));
  const area=screen.getPrimaryDisplay().workAreaSize;
  window=new BrowserWindow({
   title:'Hermes Portable · 安装向导',width:Math.min(1280,area.width),height:Math.min(900,area.height),
   minWidth:Math.min(860,area.width),minHeight:Math.min(600,area.height),show:false,
   backgroundColor:'#080f19',autoHideMenuBar:true,
   webPreferences:{...desktopWebPreferences,session:partition},
  });
  window.setMenu(null);
  window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  window.webContents.on('will-navigate',(event,url)=>{if(!allowedDesktopUrl(url,service.origin,true))event.preventDefault();});
  window.webContents.on('will-attach-webview',event=>event.preventDefault());
  window.on('close',event=>{if(!lifecycle.canExit){event.preventDefault();void lifecycle.requestClose();}});
  window.webContents.on('will-prevent-unload',event=>{if(lifecycle.canExit)event.preventDefault();});
  window.webContents.on('render-process-gone',()=>{
   if(lifecycle.canExit||noticePending)return;
   noticePending=true;
   void dialog.showMessageBox(window,{type:'warning',title:'安装界面已中断',
    message:'界面退出不代表安装已停止。可以重新打开同一会话查看状态，不会重发安装请求。',
    buttons:['重新打开界面','保留窗口'],defaultId:0,cancelId:1,noLink:true,
   }).then(async result=>{if(result.response===0&&!lifecycle.canExit&&!window.isDestroyed())await window.loadURL(service.url);})
    .catch(()=>{dialog.showErrorBox('界面恢复失败','请保留安装现场，不要重复启动安装。');})
    .finally(()=>{noticePending=false;});
  });
  window.once('ready-to-show',focus);
  await window.loadURL(service.url);
  return {window,service,lifecycle};
 }catch{
  dialog.showErrorBox('安装窗口启动失败','无法启动独立安装窗口。不会降级运行安装命令，请保留原文件。');
  if(service){try{await service.close();await service.closed;}catch{await notice('close-error');return {failed:true,exitUnconfirmed:true};}}
  fatalExit=true;app.quit();return {failed:true};
 }
}
