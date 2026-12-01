import {createInterface} from 'node:readline/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {applyShellBundle,recoverShellUpdate,recoverShellLocks,shellUpdateStatus,confirmShellUpdate} from './shell-update-core.mjs';
import {loadStagedUpdate,loadOfflineUpdate,createShellUpdateService} from './shell-update-service.mjs';
const defaultOperations={applyShellBundle,recoverShellUpdate,recoverShellLocks,shellUpdateStatus,confirmShellUpdate,loadStagedUpdate,loadOfflineUpdate,createShellUpdateService};
const failureHints={
 INSTANCE_LOCKED:'实例仍有锁。先正常退出本盘所有入口；不凭 PID 或锁龄删除锁。',
 SHELL_BOOTSTRAP_REQUIRED:'更新引导层缺失或不一致。旧 bete0.0.1 需独立迁移工具，不能直接覆盖安装。',
 SHELL_LOCAL_CHANGES:'程序文件存在本地变化，未覆盖；保留现场并核对差异。',
 SHELL_INCOMPATIBLE:'内核版本或新包入口与当前引导层不兼容。不能用普通外壳包替换引导层，不要强行覆盖。',
 SHELL_DISK_SPACE:'可用空间不足。保留当前更新备份，不通过删除恢复目录腾出空间后盲目重试。',
 SHELL_RECOVERY_REQUIRED:'存在中断状态。保留标记与备份，正常退出相关入口后选择恢复中断更新；不要先安装另一个包。',
 SHELL_RECOVERY_CHANGED:'恢复文件或日志已变化，停止自动恢复；不要修改日志摘要或手工删锁绕过。',
 SHELL_NO_RECOVERY:'没有找到可恢复的中断事务；不据此推断整个安装已验证可用。',
 SHELL_HASH_MISMATCH:'包字节与可信摘要不一致，不能安装；独立核对发布来源。',
 SHELL_RELEASE_CHANGED:'发布或安装身份已变化。重新检查和确认，不沿用先前选择。',
 SHELL_DOWNLOAD_REFUSED:'网络访问失败或来源被拒绝；可使用同一发布包的离线导入，但仍须独立可信 SHA-256。',
 SHELL_DOWNLOAD_TOO_LARGE:'更新包超出允许大小，已拒绝。',
 SHELL_RELEASE_INVALID:'发布信息不符合更新协议，未接受此更新。',
 SHELL_BUNDLE_INVALID:'包结构或文件路径不符合更新协议，未接受此更新。',
 SHELL_OFFLINE_TRUST_REQUIRED:'离线导入须提供绝对路径及独立核实的完整小写 SHA-256，不能以同包校验文件代替来源核实。',
 SHELL_REBOOT_UNCONFIRMED:'缺少所需同机重启证据；保留原锁，不提供强制清除。',
 SHELL_HOST_UNCONFIRMED:'主机身份未确认，保留原记录，不跨电脑继承恢复授权。',
 SHELL_START_NOT_CONFIRMED:'当前版本尚未完成试用确认或仍待恢复；先处理当前版本，不叠加更新。',
 SHELL_LOCK_CHANGED:'锁的归属发生变化，保留现场，不删除其他操作的锁。',
 SHELL_USAGE:'请输入菜单中列出的选项；本次没有选择更新操作。',
};
export function shellUpdateFailureMessage(error){
 const reason=Object.hasOwn(failureHints,error?.message)?error.message:'SHELL_OPERATION_FAILED';
 return '更新未完成：'+reason+'。'+(failureHints[reason]??'操作结果未确认；保留现场，重新读取状态，不要删锁、重装或格式化。');
}
// Inject only at the local test seam; HTTP never supplies paths or operations.
export async function runShellUpdateCommand(root,prompt,{operations=defaultOperations,log=console.log}={}){
 try{
  log('外壳更新：先退出本U盘工作台、CLI、Dashboard及Hermes。不会修改个人数据或内核。');
  log('1 安装已下载的在线包 / 2 恢复中断更新 / 3 撤销上次更新 / 4 离线导入 / 5 重启后隔离残锁 / 6 确认本版本可用 / 7 查看安装状态 / 8 从GitHub检查并下载 / 0 退出');
  const choice=(await prompt.question('请选择：')).trim();
  if(choice==='1'||choice==='4'){
   let load=()=>operations.loadStagedUpdate(root);
   if(choice==='4'){
    log('仅导入同一发布外壳JSON包。须从独立核实的发布者渠道取得SHA-256；同包附带的校验文件不是来源证明。不确定来源请退出。');
    const path=await prompt.question('更新包绝对路径（不加引号）：');
    const pin=await prompt.question('独立核实的完整SHA-256（64位小写）：');
    load=()=>operations.loadOfflineUpdate(root,path,pin);
   }
   const staged=await load();
   if(await prompt.question('输入完整目标版本 '+staged.version+' 确认安装：')!==staged.version)return;
   // Confirmation may be delayed indefinitely: re-read/re-authenticate afterward.
   const confirmed=await load();
   if(confirmed.version!==staged.version||!confirmed.bytes.equals(staged.bytes))throw new Error('SHELL_RELEASE_CHANGED');
   const result=await operations.applyShellBundle(root,confirmed.bytes);
   log('文件更新完成：'+result.version+'。请重新打开P2-Workbench.bat试用，正常退出后选6确认；失败选3撤销。未自动运行模型。');
  }else if(choice==='2'||choice==='3'){
   if(await prompt.question('确认所有相关程序已退出；输入 RECOVER 恢复外壳备份：')!=='RECOVER')return;
   const result=await operations.recoverShellUpdate(root,{rollback:choice==='3'});log('已恢复外壳文件：'+result.version+'。备份继续保留。');
  }else if(choice==='5'){
   log('仅限同一Windows安装、同一路径在正常重启后的保守恢复；不支持克隆、虚拟机快照回退或网络共享。只读查询系统标识并保存其哈希，不修改注册表。');
   log('须检测到系统运行时长小于旧锁记录至少60秒；条件不足、旧格式或缺损锁均拒绝。不凭PID、锁龄或人工确认直接删锁。');
   if(await prompt.question('确认满足上述环境、已经重启且未再启动实例，输入 REBOOT：')!=='REBOOT')return;
   const result=await operations.recoverShellLocks(root);log('已隔离残锁数量：'+result.count+'，原记录保留；未恢复或更新程序文件。有中断更新请重新进入并选2。');
  }else if(choice==='6'){
   const expected=await operations.shellUpdateStatus(root);
   if(!['control-ready','confirmed'].includes(expected.status))throw new Error('SHELL_START_NOT_CONFIRMED');
   if(await prompt.question('仅在页面试用成功且已正常退出后，输入版本 '+expected.version+' 确认可用：')!==expected.version)return;
   const result=await operations.confirmShellUpdate(root,expected);log('已记录用户确认：'+result.version+'；不代表模型、Windows全项验收或正式发布通过。');
  }else if(choice==='8'){
   const service=await operations.createShellUpdateService(root);
   try{
    const available=await service.check();
    if(available.phase==='failed')throw new Error(available.reason??'SHELL_OPERATION_FAILED');
    if(available.phase==='no-release'){log('没有可用的外壳更新。');return;}
    if(available.phase!=='available'||!available.latestVersion)throw new Error('SHELL_RELEASE_CHANGED');
    const installation=await service.installation();
    if(installation.version!==available.currentVersion||!['baseline','confirmed','restored'].includes(installation.status))throw new Error('SHELL_START_NOT_CONFIRMED');
    if(await prompt.question('从固定GitHub仓库下载 '+available.latestVersion+'，输入完整版本确认（不安装）：')!==available.latestVersion)return;
    const staged=await service.stage();if(staged.phase!=='staged')throw new Error(staged.reason??'SHELL_OPERATION_FAILED');
    log('更新包已校验并暂存，没有替换程序。重新进入后选1，确认版本并安装；无需启动工作台下载。');
   }finally{service.close();}
  }else if(choice==='7'){
   const result=await operations.shellUpdateStatus(root);
   const labels={'baseline':'首次安装基线','awaiting-start':'文件已更新，尚未启动','control-ready':'管理服务启动过，等待用户试用确认','confirmed':'用户已确认本版本可用','restored':'已恢复旧版本','recovery-required':'存在中断更新，需恢复'};
   log((labels[result.status]??'状态未知')+(result.version?'：'+result.version:''));
  }else if(choice!=='0')throw new Error('SHELL_USAGE');
 }finally{prompt.close();}
}
export async function runShellUpdate(){
 if(process.platform!=='win32')throw new Error('WINDOWS_REQUIRED');
 const root=dirname(dirname(fileURLToPath(import.meta.url))),prompt=createInterface({input:process.stdin,output:process.stdout});
 return runShellUpdateCommand(root,prompt);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 runShellUpdate().catch(error=>{
  console.error(shellUpdateFailureMessage(error));process.exitCode=1;
 });
}
