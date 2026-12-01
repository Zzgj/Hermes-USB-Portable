// Installer-only diagnostics and explicit per-operation loopback proxy policy.
// No raw command arguments, stderr, user paths, inherited proxy or credentials.
export const installerSteps=Object.freeze({
 'package-verify':'校验安装包、目标目录和版本', 'workspace-create':'创建独占准备目录', 'runtime-copy':'复制并校验运行时材料',
 'runtime-extract':'解压 PortableGit', 'project-init':'初始化包内项目源码目录',
 'project-bundle':'校验固定项目源码包', 'project-fetch':'从包内获取项目源码',
 'project-checkout':'检出固定项目版本', 'project-identity':'核对项目提交身份',
 'kernel-init-direct':'初始化内核直连准备目录', 'kernel-init-proxy':'初始化内核代理准备目录',
 'kernel-probe-direct':'直连检查 GitHub 源码服务', 'kernel-probe-proxy':'通过代理检查 GitHub 源码服务',
 'kernel-fetch-direct':'直连获取固定 Hermes 内核', 'kernel-fetch-proxy':'通过代理获取固定 Hermes 内核',
 'kernel-checkout':'检出固定 Hermes 内核', 'kernel-identity':'核对内核提交身份',
 'source-verify':'核对源码与安装材料清单', 'runtime-inventory':'生成运行时库存',
 'assembly':'组装新安装目录', 'assembly-config':'读取并检查组装配置', 'assembly-inspect':'检查组装输入与固定源码', 'assembly-claim':'独占创建新安装目录与中断标记',
 'assembly-runtime':'部署运行时', 'assembly-source':'部署本地固定源码',
 'assembly-versions':'检查 Python、Node 和 npm 版本', 'python-config':'保留固定内核的依赖解析策略并隔离个人配置', 'python-dependencies':'下载并安装 Python 依赖',
 'python-check':'检查 Python 依赖一致性', 'dashboard-dependencies':'下载 Dashboard 依赖',
 'dashboard-build':'构建 Dashboard', 'workbench-dependencies':'下载工作台依赖',
 'workbench-build':'构建工作台', 'assembly-source-check':'检查构建未改动受控源码',
 'assembly-payload':'部署程序并建立更新库存', 'assembly-receipt':'写入组装记录',
 'assembly-guard':'检查启动入口并发布就绪标记', 'readback':'回读校验最终安装',
 'recovery-checkpoint':'保存固定材料身份以备失败恢复', 'recovery-verify':'重新核验恢复材料及安装身份', 'recovery-claim':'独占领取本次安装或恢复尝试',
});
export const installerReasons=Object.freeze({
 INSTALL_PROXY_INVALID:'代理必须是无账号密码的本机 HTTP 地址，例如 http://127.0.0.1:7897。',
 INSTALL_DISK_FULL:'磁盘空间不足。保留现场，不覆盖重装。', INSTALL_PERMISSION:'文件访问被拒绝，请检查目录权限或安全软件记录。',
 INSTALL_FILE_MISSING:'所需文件或目录不存在。', INSTALL_UNKNOWN:'未识别的错误；保留现场和诊断记录，不盲目重试。',
 NETWORK_TIMEOUT:'连接或传输等待超时。', NETWORK_DNS:'无法解析远程主机或代理地址。',
 NETWORK_CONNECT:'网络连接失败或中断；请检查网络与本机代理监听。', NETWORK_TLS:'证书或 TLS 校验失败，不会关闭证书校验重试。',
 NETWORK_AUTH:'远端或代理要求认证；本安装器不读取私人凭据。', NETWORK_HTTP:'远端返回 HTTP 错误。',
 GIT_REVISION_MISSING:'远端无法提供指定提交，不会改用其他版本。', COMMAND_FAILED:'命令非零退出，未识别到更具体的安全错误类别。',
 DEPENDENCY_LOCK_MISMATCH:'工具报告依赖锁文件缺失或需要更新；不会自动改锁或取消锁定安装。',
 DEPENDENCY_CONFIG:'固定内核的依赖解析配置无法读取或不受支持；不会忽略配置继续安装。',
 DEPENDENCY_INSTALL:'工具报告依赖解压、复制或环境创建失败；保留现场，不自动安装编译器或覆盖重装。',
 DEPENDENCY_EXTRA_MISSING:'工具报告请求的可选依赖组不存在；需要核对固定内核与安装参数。',
 DEPENDENCY_RESOLUTION:'工具报告依赖版本无法解析或找不到匹配版本；不应仅按网络超时重试。',
 DEPENDENCY_PLATFORM:'工具报告缺少匹配当前 Python／系统平台的安装材料。',
 DEPENDENCY_BUILD:'工具报告依赖构建失败；不自动安装系统编译器或更换依赖版本。',
 DEPENDENCY_DOWNLOAD:'工具报告依赖材料获取失败，但尚未识别出具体网络原因；不能据此认定代理端口错误。',
 EXPERIMENT_COMMAND_TIMEOUT:'命令达到时间上限。', EXPERIMENT_COMMAND_TREE_UNCONFIRMED:'无法确认本次命令的进程树退出，禁止自动重试。',
 EXPERIMENT_COMMAND_WORKER_FAILED:'受监督执行器未正常完成。', EXPERIMENT_COMMAND_RECEIPT:'命令结果记录缺失或不一致。',
 EXPERIMENT_COMMAND_TRANSPORT:'监督通信异常。', EXPERIMENT_COMMAND_PROTOCOL:'监督协议异常。',
 EXPERIMENT_COMMAND_SPAWN_FAILED:'无法创建本次命令进程。', EXPERIMENT_COMMAND_CLEANUP_FAILED:'命令临时材料清理失败。',
 EXPERIMENT_COMMAND_FAILED:'命令失败。', EXPERIMENT_COMMAND_ARGUMENTS:'命令参数校验失败。',
 WINDOWS_REQUIRED:'此安装器需要 Windows。', ONLINE_NEW_TARGET_REQUIRED:'目标必须是尚不存在的新目录，且不能与材料目录互相包含。',
 ONLINE_ABSOLUTE_PATHS_REQUIRED:'需要有效的绝对目录。', ONLINE_PACKAGE_CHANGED:'安装材料摘要不符，请勿继续使用该副本。',
 ONLINE_MANIFEST_INVALID:'安装包清单格式或来源模式不符。', ONLINE_PACKAGE_INCOMPLETE:'安装包缺少必要文件。',
 ONLINE_UNLISTED_PACKAGE_FILE:'安装材料中存在清单外文件。', ONLINE_RELEASE_INVALID:'安装包版本或兼容身份不符。',
 ONLINE_GIT_ARCHIVE_CHANGED:'PortableGit 材料校验失败。', ONLINE_GIT_INCOMPLETE:'PortableGit 解压结果不完整。',
 ONLINE_SOURCE_MISMATCH:'获取的源码不是指定提交。', ONLINE_RELEASE_SOURCE_MISMATCH:'源码版本与安装包不一致。',
 ONLINE_COMPONENT_LOCK_MISMATCH:'源码运行时清单与安装包不一致。', ONLINE_RUNTIME_PRIVATE_FILE:'运行时材料中出现不允许的个人配置文件。',
 ONLINE_RELEASE_READBACK_FAILED:'安装后版本回读不一致。', ONLINE_UPDATER_READBACK_FAILED:'更新引导或库存回读不一致。',
 ONLINE_READBACK_FAILED:'最终安装完整性检查失败。', ONLINE_ASSEMBLY_RESULT_INVALID:'组装结果不符合约定。',
 ONLINE_LINK_REJECTED:'路径中存在不允许的链接。', ONLINE_FILE_REQUIRED:'预期普通文件。', ONLINE_PATH_REJECTED:'路径不符合安装规则。',
 EXPERIMENT_TARGET_EXISTS:'组装目标已经存在，禁止覆盖。', EXPERIMENT_SOURCE_MISMATCH:'组装源码身份不符。',
 EXPERIMENT_DIRTY_SOURCE:'源码存在受控文件修改。', EXPERIMENT_RUNTIME_VERSION_MISMATCH:'运行时实际版本与锁定清单不一致。',
 EXPERIMENT_NODE_NPM_UNSUPPORTED:'Node 或 npm 版本不受支持。', EXPERIMENT_PYTHON_UNSUPPORTED:'Python 版本不受支持。',
 EXPERIMENT_VENV_MISSING:'Python 依赖安装未生成预期环境。', EXPERIMENT_BUILD_CHANGED_SOURCE:'依赖安装或构建修改了受控源码。',
 EXPERIMENT_MATERIAL_CHANGED:'组装材料字节校验失败。', EXPERIMENT_INVENTORY_INVALID:'运行时库存格式不合法。',
 EXPERIMENT_RUNTIME_INCOMPLETE:'运行时库存缺少必要程序。', EXPERIMENT_WORKBENCH_ASSETS_MISSING:'工作台构建结果缺失。',
 EXPERIMENT_DASHBOARD_ASSETS_MISSING:'Dashboard 构建结果缺失。', ENTRY_COORDINATION_UNCONFIRMED:'启动入口一致性检查失败。',
 ONLINE_SYSTEM_ROOT_REQUIRED:'缺少有效的 Windows 系统目录。', ONLINE_INTERACTIVE_ONLY:'此安装入口只接受交互确认，不接受命令行参数。',
 ONLINE_CONFIRMATION_REQUIRED:'请在交互终端运行安装入口。', ONLINE_NOT_CONFIRMED:'未输入 INSTALL，已取消安装。',
 EXPERIMENT_ARGUMENTS_INVALID:'组装参数或固定提交格式错误。', EXPERIMENT_ASSEMBLER_SOURCE_MISMATCH:'组装器不是指定项目源码中的版本。',
 EXPERIMENT_ASSET_PATH_REJECTED:'程序资源路径不符合安全规则。', EXPERIMENT_DIRECTORY_REQUIRED:'预期普通目录。',
 EXPERIMENT_ENTRY_SCOPE_INVALID:'安装入口范围无效。', EXPERIMENT_FILE_REQUIRED:'预期普通文件。',
 EXPERIMENT_INVENTORY_REQUIRED:'缺少运行时库存文件。', EXPERIMENT_LINK_REJECTED:'组装路径含不允许的链接。',
 EXPERIMENT_LOCK_INVALID:'运行时锁定清单缺少内核条目。', EXPERIMENT_ROOTS_OVERLAP:'安装目标与源材料目录重叠。',
 EXPERIMENT_RUNTIME_LOCK_MISMATCH:'运行时库存与源码锁定清单不一致。', EXPERIMENT_SHELL_INCOMPLETE:'便携启动文件缺失。',
 EXPERIMENT_SHELL_UPDATE_INCOMPLETE:'外壳更新引导文件或版本记录不完整。', EXPERIMENT_SOURCE_ENV_REJECTED:'源码目录含私人环境配置，拒绝复制。',
 EXPERIMENT_USAGE:'组装入口参数无效。', INSTALL_PROGRESS_INVALID:'诊断记录位置无效或已存在。',
 INSTALL_RECORD_INVALID:'安装材料或结果记录不是有效的 JSON。',
 INSTALL_RECOVERY_LEGACY:'旧安装现场没有本协议恢复记录，不能直接续装；保留现场，需使用经验证的旧版恢复适配。',
 INSTALL_RECOVERY_RECORD:'恢复记录缺失、损坏或不符合协议；不会回退使用更早的恢复资格。',
 INSTALL_RECOVERY_IDENTITY:'安装包、固定源码、准备目录或目标身份不一致，拒绝续装。',
 INSTALL_RECOVERY_CHANGED:'原材料、目标固定文件或额外配置已变化，拒绝继续执行。',
 INSTALL_RECOVERY_LINK:'恢复现场含链接或非普通文件，拒绝跨目录执行。',
 INSTALL_RECOVERY_BUSY:'本次恢复已被其他执行者领取，禁止重复启动。',
 INSTALL_RECOVERY_BLOCKED:'此现场不满足恢复条件：仅支持已确认内外进程退出的依赖阶段失败；中断、发布阶段和已完成实例不自动续装。',
});
export function validateInstallerProxy(value=''){
 if(value==='')return '';
 if(typeof value!=='string')throw new Error('INSTALL_PROXY_INVALID');
 const match=/^http:\/\/(127\.0\.0\.1|\[::1\]):([1-9][0-9]{0,4})$/.exec(value);
 if(!match||Number(match[2])>65535)throw new Error('INSTALL_PROXY_INVALID');
 return value;
}
export function dependencyNetworkEnvironment(proxy=''){
 validateInstallerProxy(proxy);
 const env={UV_HTTP_TIMEOUT:'120',UV_HTTP_RETRIES:'1',npm_config_fetch_retries:'1',npm_config_fetch_timeout:'120000'};
 if(proxy)Object.assign(env,{HTTP_PROXY:proxy,HTTPS_PROXY:proxy,http_proxy:proxy,https_proxy:proxy,
  NO_PROXY:'localhost,127.0.0.1,::1',no_proxy:'localhost,127.0.0.1,::1',npm_config_proxy:proxy,npm_config_https_proxy:proxy});
 return env;
}
export function safeInstallerFailure(error,step='package-verify'){
 const mapped={ENOSPC:'INSTALL_DISK_FULL',EACCES:'INSTALL_PERMISSION',EPERM:'INSTALL_PERMISSION',ENOENT:'INSTALL_FILE_MISSING'};
 const reason=Object.hasOwn(installerReasons,error?.message)?error.message:(mapped[error?.code]??(error instanceof SyntaxError?'INSTALL_RECORD_INVALID':'INSTALL_UNKNOWN'));
 return {step:Object.hasOwn(installerSteps,error?.step)?error.step:(Object.hasOwn(installerSteps,step)?step:'package-verify'),reason,
  exitCode:Number.isInteger(error?.exitCode)&&error.exitCode>=0&&error.exitCode<=0xffffffff?error.exitCode:null,
  commandTreeExited:typeof error?.treeExited==='boolean'?error.treeExited:null};
}
export function createInstallerSteps(event=()=>{},{heartbeatMs=10000}={}){
 let currentStep='package-verify';
 return {get currentStep(){return currentStep;},async run(step,action){
  if(!Object.hasOwn(installerSteps,step))throw new Error('INSTALL_UNKNOWN');
  currentStep=step;
  const start=Date.now();event({step,state:'started',elapsedSeconds:0});
  let reportError;
  const timer=setInterval(()=>{try{event({step,state:'waiting',elapsedSeconds:Math.floor((Date.now()-start)/1000)});}catch(error){reportError=error;}},heartbeatMs);
  try{const result=await action();if(reportError)throw reportError;event({step,state:'completed',elapsedSeconds:Math.floor((Date.now()-start)/1000)});return result;}
  catch(error){const detail=safeInstallerFailure(error,step);try{event({...detail,state:'failed'});}catch{}throw Object.assign(new Error(detail.reason),{...detail,treeExited:detail.commandTreeExited,networkOperation:error?.networkOperation===true,attempts:error?.attempts});}
  finally{clearInterval(timer);}
 }};
}
// A failed CLI keeps its nonzero exit; this bounded stdout frame carries only
// diagnostics. It is never process-tree proof or permission to continue.
export function installerFailureFrame(error,step='assembly-inspect'){
 const {reason,step:failedStep,exitCode}=safeInstallerFailure(error,step);
 return {schema:1,kind:'installer-failure',step:failedStep,reason,exitCode};
}
export function parseInstallerFailureFrame(text){
 if(typeof text!=='string'||Buffer.byteLength(text)>4096)return null;
 try{
  const data=JSON.parse(text);
  if(!data||Object.keys(data).sort().join(',')!=='exitCode,kind,reason,schema,step'||
   data.schema!==1||data.kind!=='installer-failure'||!Object.hasOwn(installerSteps,data.step)||
   !Object.hasOwn(installerReasons,data.reason)||
   !(data.exitCode===null||Number.isInteger(data.exitCode)&&data.exitCode>=0&&data.exitCode<=0xffffffff))return null;
  return {step:data.step,reason:data.reason,exitCode:data.exitCode};
 }catch{return null;}
}
export async function withNetworkFallback(proxy,attempt,event=()=>{}){
 validateInstallerProxy(proxy);const attempts=[];
 for(const [mode,url] of [['direct',''],...(proxy?[['proxy',proxy]]:[])]){
  try{return await attempt(mode,url);}
  catch(error){
   const detail=safeInstallerFailure(error,'kernel-fetch-'+mode);attempts.push({mode,...detail});
   const retryable=['NETWORK_TIMEOUT','NETWORK_CONNECT','NETWORK_DNS','EXPERIMENT_COMMAND_TIMEOUT'].includes(detail.reason);
   if(mode==='direct'&&proxy&&error?.treeExited===true&&error?.networkOperation===true&&retryable){event({step:detail.step,state:'retry-proxy',reason:detail.reason});continue;}
   throw Object.assign(new Error(detail.reason),{...detail,treeExited:detail.commandTreeExited,attempts});
  }
 }
}
export function parseFileMeasurement(value){
 if(!value||value.unit!=='files'||!Number.isSafeInteger(value.current)||!Number.isSafeInteger(value.total)||value.total<=0||value.current<0||value.current>value.total)return null;
 return {unit:'files',current:value.current,total:value.total,percent:Math.floor(value.current/value.total*100)};
}
export function parseCommandProgress(data){
 if(!data||data.schema!==1||!['receiving','resolving','counting','compressing','checkout'].includes(data.phase))return null;
 if(Object.keys(data).some(k=>!['schema','phase','percent','current','total','receivedBytes','bytesPerSecond'].includes(k)))return null;
 if(![data.percent,data.current,data.total].every(Number.isSafeInteger)||data.percent<0||data.percent>100||data.current<0||data.total<=0||data.current>data.total)return null;
 const out={phase:data.phase,percent:data.percent,current:data.current,total:data.total};
 for(const key of ['receivedBytes','bytesPerSecond'])if(key in data){if(!Number.isSafeInteger(data[key])||data[key]<0)return null;out[key]=data[key];}
 return out;
}
export function printInstallerEvent(event){
 if(!Object.hasOwn(installerSteps,event?.step))return;
 if(event.state==='progress'){
  const files=parseFileMeasurement(event.measurement);
  if(files){console.log('[进度] '+installerSteps[event.step]+'：文件 '+files.current+'/'+files.total+' ('+files.percent+'%)');return;}
  const p=parseCommandProgress({schema:1,...event.progress});if(!p)return;
  const names={receiving:'接收对象',resolving:'解析增量',counting:'统计对象',compressing:'压缩对象',checkout:'检出文件'};
  const size=p.receivedBytes===undefined?'':'，已接收 '+(p.receivedBytes/1048576).toFixed(2)+' MiB';
  const rate=p.bytesPerSecond===undefined?'':'，速度 '+(p.bytesPerSecond/1024).toFixed(1)+' KiB/s';
  console.log('[进度] '+installerSteps[event.step]+'：'+names[p.phase]+' '+p.percent+'% ('+p.current+'/'+p.total+')'+size+rate);return;
 }
 const states={started:'开始',completed:'完成',waiting:'仍在执行',failed:'失败','retry-proxy':'直连失败，改用本次指定代理'};
 if(!Object.hasOwn(states,event.state))return;
 const elapsed=Number.isSafeInteger(event.elapsedSeconds)&&event.elapsedSeconds>=0?'，已等待 '+event.elapsedSeconds+' 秒':'';
 console.log('['+states[event.state]+'] '+installerSteps[event.step]+(event.state==='waiting'?elapsed+'；等待完成或下一条实际进度，计时不代表下载进度':''));
 if(event.state==='failed'&&Object.hasOwn(installerReasons,event.reason))console.log('原因 ['+event.reason+']：'+installerReasons[event.reason]);
 if(event.state==='failed'){
  if(Number.isInteger(event.exitCode))console.log('命令退出码：'+event.exitCode);
  console.log('命令进程树退出：'+(event.commandTreeExited===true?'已确认':event.commandTreeExited===false?'未确认，禁止重试':'不适用或无执行证据'));
 }
}
