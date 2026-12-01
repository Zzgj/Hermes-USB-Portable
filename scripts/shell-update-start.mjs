// Immutable protocol-1 entry: acquire the relevant lifetime lock BEFORE loading
// replaceable modules. Workbench and legacy use different locks and may coexist;
// the updater requires both. Unknown process ownership is never reclaimed here.
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {rootPath,installedRelease,acquireShellSession,acquireLegacyStartup,assertShellStartup,recordShellControlReady} from './shell-update-core.mjs';
export async function startShellEntry(mode,args,{load}={}){
 if(!['workbench','legacy'].includes(mode)||!Array.isArray(args)||args[0]!=='--root'||typeof args[1]!=='string')throw new Error('SHELL_STARTUP_INVALID');
 const root=await rootPath(args[1]);await installedRelease(root);
 const lock=await (mode==='workbench'?acquireShellSession(root):acquireLegacyStartup(root));
 const lease={root,home:join(root,'data'),release:lock.release,claimed:false,recordControlReady:mode==='workbench'?()=>recordShellControlReady(root,lock):undefined};
 try{
  await assertShellStartup(root);
  const module=await (load?load(mode):import(pathToFileURL(join(root,'workbench/scripts',mode==='workbench'?'launch-managed.mjs':'legacy-hermes-entry.mjs')).href));
  return await (mode==='workbench'?module.launch(args,{startupLease:lease}):module.launchLegacy(args,{startupLease:lease}));
 }finally{
  // Once claimed, the existing lifecycle owns release and keeps unknown trees
  // locked. Import/admission failures have not started a process and release here.
  if(!lease.claimed)await lease.release();
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const args=process.argv.slice(2),mode=args[0]==='--legacy'?'legacy':'workbench';if(mode==='legacy')args.shift();
 const ownRoot=dirname(dirname(fileURLToPath(import.meta.url)));
 rootPath(args[1]??'').then(root=>{if(root!==ownRoot)throw new Error('SHELL_STARTUP_INVALID');return startShellEntry(mode,args);}).then(code=>{if(mode==='legacy')process.exitCode=Number.isInteger(code)&&code>=0&&code<=255?code:1;}).catch(()=>{console.error('启动未确认：请保留实例锁与恢复标记。不要删除锁、覆盖旧实例或格式化。');process.exitCode=1;});
}
