// Local-only bootstrap UI. Reuses the original coordinator and its safety gates.
import {createServer} from 'node:http';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {join,resolve,win32} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {installOnlineExperiment} from './install-online-experiment.mjs';
import {installerSteps,installerReasons,safeInstallerFailure,validateInstallerProxy} from './installer-diagnostics.mjs';
import {createGuiProgress,projectGuiEvent,finishGuiProgress,installerGroups} from './installer-gui-state.mjs';

const assetTypes={'/':'text/html; charset=utf-8','/app.mjs':'text/javascript; charset=utf-8','/style.css':'text/css; charset=utf-8'};
const assetNames={'/':'index.html','/app.mjs':'app.mjs','/style.css':'style.css'};
const guiErrors=Object.freeze({GUI_REQUEST:'请核对安装方式、绝对目录和授权确认。',GUI_BUSY:'已有安装正在执行，不能重复启动。',GUI_REPLAY:'请求已处理；请读取当前状态，不要重复提交。',GUI_RECOVERY:'此会话不能开始新的安装；仅允许明确获准的同包续装。',GUI_LIMIT:'本会话尝试次数已达到上限，请保留现场。',GUI_AUTH:'会话验证失败，请从安装入口重新打开页面。',GUI_PLATFORM:'实际安装仅支持 Windows。',GUI_CLOSING:'安装器正在关闭。'});
const reject=reason=>{throw Object.assign(new Error(reason),{guiReason:reason});};
function cleanPath(value){return typeof value==='string'&&value.length<=4096&&/^[A-Za-z]:[\\/]/.test(value)&&!/[\0\r\n]/.test(value);}
async function bodyJson(request){
 const chunks=[];let length=0;
 for await(const chunk of request){length+=chunk.length;if(length>16384)reject('GUI_REQUEST');chunks.push(chunk);}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{reject('GUI_REQUEST');}
}
function sameToken(header,token){
 if(typeof header!=='string'||header.length!==token.length+7)return false;
 const actual=Buffer.from(header),expected=Buffer.from('Bearer '+token);
 return actual.length===expected.length&&timingSafeEqual(actual,expected);
}
export async function startInstallerGui({packageRoot,platform=process.platform,host=process.env,install=installOnlineExperiment,assetsRoot=fileURLToPath(new URL('../installer-ui/',import.meta.url)),idleMs=300000}={}){
 if(typeof packageRoot!=='string')throw new Error('GUI_PACKAGE_REQUIRED');
 const release=JSON.parse(await readFile(join(packageRoot,'manifests/portable-release.json'),'utf8'));
 if(!/^bete\d+\.\d+\.\d+$/.test(release.version))throw new Error('GUI_PACKAGE_REQUIRED');
 const assets=new Map();
 for(const [url,name] of Object.entries(assetNames)){
  const bytes=await readFile(join(assetsRoot,name));if(bytes.length>256*1024)throw new Error('GUI_ASSET_LIMIT');assets.set(url,bytes);
 }
 const token=randomBytes(32).toString('hex'),seen=new Set();
 let job=null,sequence=0,viewSequence=0,lastSeen=Date.now(),closing=false,origin,timer,closePromise;
 let resolveClosed,rejectClosed;
 const closed=new Promise((resolve,reject)=>{resolveClosed=resolve;rejectClosed=reject;});
 // A browser-only caller may not subscribe; retain rejection for desktop
 // lifecycle consumers without creating an unhandled rejection.
 void closed.catch(()=>{});
 function view(){
  return {schema:1,revision:++viewSequence,version:release.version,platform,closing,serverTime:Date.now(),
   groups:installerGroups.map(({id,title,subtitle})=>({id,title,subtitle})),steps:installerSteps,
   job:job?structuredClone(job):null};
 }
 function send(response,status,data,type='application/json; charset=utf-8'){
  response.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',
   'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'Cross-Origin-Resource-Policy':'same-origin'});
  response.end(type.startsWith('application/json')?JSON.stringify(data):data);
 }
 const server=createServer((request,response)=>{void handle(request,response).catch(()=>{if(!response.headersSent)send(response,400,{error:'GUI_REQUEST',message:guiErrors.GUI_REQUEST});else response.destroy();});});
 server.requestTimeout=10000;server.headersTimeout=10000;server.maxHeadersCount=40;
 async function handle(request,response){
  if(request.headers.host!==new URL(origin).host||request.headers['sec-fetch-site']==='cross-site'||request.headers.origin&&request.headers.origin!==origin){send(response,403,{error:'GUI_AUTH',message:guiErrors.GUI_AUTH});return;}
  const path=request.url;
  if(request.method==='GET'&&assets.has(path)){send(response,200,assets.get(path),assetTypes[path]);return;}
  if(!sameToken(request.headers.authorization,token)){send(response,403,{error:'GUI_AUTH',message:guiErrors.GUI_AUTH});return;}
  lastSeen=Date.now();
  if(request.method==='GET'&&path==='/api/state'){send(response,200,view());return;}
  if(request.method!=='POST'||!['/api/start','/api/close'].includes(path)){send(response,404,{error:'GUI_REQUEST'});return;}
  if(request.headers.origin!==origin||request.headers['content-type']!=='application/json'){send(response,403,{error:'GUI_AUTH',message:guiErrors.GUI_AUTH});return;}
  try{
   if(closing)reject('GUI_CLOSING');
   const body=await bodyJson(request);
   // Recheck after body read: two concurrent requests cannot both admit work.
   if(closing)reject('GUI_CLOSING');
   if(job?.progress.status==='running')reject('GUI_BUSY');
   if(path==='/api/close'){
    if(!body||body.confirmed!==true||Object.keys(body).length!==1)reject('GUI_REQUEST');
    closing=true;send(response,200,{closed:true});setImmediate(()=>{void close().catch(()=>{});});return;
   }
   if(platform!=='win32')reject('GUI_PLATFORM');
   if(!body||Object.keys(body).sort().join(',')!=='confirmed,mode,proxyUrl,requestId,resumeWork,target'||
    !['INSTALL','RESUME'].includes(body.mode)||body.confirmed!==true||!cleanPath(body.target)||
    typeof body.proxyUrl!=='string'||body.proxyUrl.length>100||typeof body.requestId!=='string'||!/^[a-f0-9-]{36}$/.test(body.requestId)||
    (body.mode==='INSTALL'?body.resumeWork!==null:!cleanPath(body.resumeWork)))reject('GUI_REQUEST');
   validateInstallerProxy(body.proxyUrl);
   if(seen.has(body.requestId))reject('GUI_REPLAY');
   if(seen.size>=16)reject('GUI_LIMIT');
   if(job&&!(job.progress.status==='failed'&&job.result?.resumeAllowed===true&&body.mode==='RESUME'&&body.target===job.target&&body.resumeWork===job.result.work))reject('GUI_RECOVERY');
   seen.add(body.requestId);
   const admitted={id:++sequence,target:body.target,progress:createGuiProgress(body.mode),result:null};
   job=admitted;
   // No command, package path or executor can be supplied by the browser.
   const options={packageRoot,target:body.target,proxyUrl:body.proxyUrl,resumeWork:body.resumeWork};
   send(response,202,{accepted:true,id:admitted.id});
   void Promise.resolve().then(()=>install(options,{platform,host,event:event=>{if(job===admitted)projectGuiEvent(admitted.progress,event);}})).then(result=>{
    if(result?.status!=='prepared-not-accepted')throw new Error('ONLINE_ASSEMBLY_RESULT_INVALID');
    admitted.result={status:'prepared-not-accepted',target:admitted.target,work:typeof result.work==='string'?result.work:null,resumeAllowed:false};
    finishGuiProgress(admitted.progress,true);
   }).catch(error=>{
    const source=error?.diagnostic;
    const detail=source?safeInstallerFailure(Object.assign(new Error(source.reason),{step:source.step,exitCode:source.exitCode,treeExited:source.commandTreeExited})):safeInstallerFailure(error,admitted.progress.currentStep);
    projectGuiEvent(admitted.progress,{...detail,state:'failed'});
    admitted.result={status:'failed-preserved',...detail,message:installerReasons[detail.reason],
     recoveryReason:Object.hasOwn(installerReasons,error?.recoveryReason)?error.recoveryReason:null,
     work:typeof error?.work==='string'&&error.work.length<=4096?error.work:null,
     resumeAllowed:error?.recoveryState==='resumable'&&error?.treeExited===true&&typeof error?.work==='string'};
    finishGuiProgress(admitted.progress,false);
   });
  }catch(error){
   const code=error.guiReason??(error.message==='INSTALL_PROXY_INVALID'?error.message:'GUI_REQUEST');
   send(response,['GUI_BUSY','GUI_REPLAY','GUI_RECOVERY','GUI_LIMIT','GUI_CLOSING'].includes(code)?409:400,{error:code,message:guiErrors[code]??installerReasons[code]});
  }
 }
 async function close(){
  if(job?.progress.status==='running')throw new Error('GUI_BUSY');
  closing=true;clearInterval(timer);
  if(!closePromise)closePromise=new Promise((done,reject)=>{
   server.close(error=>{if(error)reject(error);else done();});server.closeIdleConnections();
  }).then(()=>{resolveClosed();},error=>{rejectClosed(error);throw error;});
  return closePromise;
 }
 await new Promise((done,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',done);});
 origin='http://127.0.0.1:'+server.address().port;
 timer=setInterval(()=>{if(job?.progress.status!=='running'&&Date.now()-lastSeen>idleMs)void close().catch(()=>{});},Math.min(idleMs,10000));timer.unref();
 return {origin,url:origin+'/#token='+token,token,close,closed};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  if(process.argv.length!==2)throw new Error('GUI_ARGUMENTS');
  const service=await startInstallerGui({packageRoot:fileURLToPath(new URL('../../',import.meta.url))});
  console.log('Installer UI: '+service.url);
  if(process.platform==='win32'){
   // The only browser-launch argument is our generated loopback URL, never input.
   const opener=spawn(win32.join(process.env.SystemRoot||'C:\\Windows','explorer.exe'),[service.url],{windowsHide:true,stdio:'ignore'});
   opener.on('error',()=>{console.error('Unable to open browser. Use the local installer URL.');});opener.unref();
  }
 }catch{console.error('Unable to start the local installer UI. Use Install-Online.bat for diagnostics.');process.exitCode=1;}
}
