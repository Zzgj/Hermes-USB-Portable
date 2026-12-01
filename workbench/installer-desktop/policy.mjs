// Pure desktop policy: no renderer privileges or alternate installer executor.
const paths=new Set(['/','/style.css','/app.mjs','/api/state','/api/start','/api/close']);
export function allowedDesktopUrl(value,origin,navigation=false){
 try{
  const base=new URL(origin),url=new URL(value);
  return base.protocol==='http:'&&base.hostname==='127.0.0.1'&&base.port!==''&&base.origin===origin&&
   url.origin===origin&&!url.username&&!url.password&&!url.search&&
   (navigation?url.pathname==='/':paths.has(url.pathname));
 }catch{return false;}
}
export const desktopWebPreferences=Object.freeze({
 nodeIntegration:false,nodeIntegrationInWorker:false,nodeIntegrationInSubFrames:false,
 contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,
 webviewTag:false,devTools:false,spellcheck:false,
});

// HTTP admission remains the authority. Checking a UI snapshot would race with
// a late installation POST; only service.close() can atomically refuse shutdown.
export function createDesktopLifecycle(service,{exit,notice}){
 if(!service?.closed||typeof service.closed.then!=='function')throw new Error('DESKTOP_CLOSE_CONTRACT_REQUIRED');
 let canExit=false,pending=null;
 const settled=service.closed.then(()=>{canExit=true;exit();},()=>notice('close-error'));
 return {
  get canExit(){return canExit;},settled,
  requestClose(){
   if(canExit)return Promise.resolve(true);
   if(pending)return pending;
   pending=Promise.resolve().then(()=>service.close()).then(()=>service.closed).then(()=>true,error=>{
    notice(error?.message==='GUI_BUSY'?'busy':'close-error');return false;
   }).finally(()=>{pending=null;});
   return pending;
  },
 };
}
