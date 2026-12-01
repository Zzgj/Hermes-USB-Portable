// Code-only delivery assembler; running this builder requires separate approval.
// Copies a fixed clean source's external tools. Does not read an installation.
import {mkdir,writeFile,realpath,lstat,readFile} from 'node:fs/promises';
import {dirname,join,isAbsolute,relative,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const fail=reason=>{throw new Error(reason);};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const recoveryKitFiles=[
 'scripts/shell-migration-cli.mjs','scripts/shell-migration-transaction.mjs','scripts/shell-migration-plan.mjs',
 'scripts/shell-migration-writer-transport.mjs','scripts/shell-migration-windows-writer.py',
 'scripts/shell-migration-windows-reader.py','scripts/shell-migration-windows-transport.mjs',
 'scripts/shell-migration-inspect.mjs','scripts/shell-migration-reader.mjs','scripts/shell-migration-materials.mjs',
 'scripts/shell-update-core.mjs','scripts/shell-update-policy.mjs','scripts/shell-update-host.mjs',
 'manifests/shell-migration-bete001.json','workbench/scripts/package-policy.mjs',
];
export async function buildMigrationRecoveryKit(source,out){
 if(!isAbsolute(source)||!isAbsolute(out))fail('MIGRATION_ARGUMENTS_INVALID');
 source=await realpath(source);out=resolve(out);
 const parent=await realpath(dirname(out)),destination=join(parent,relative(dirname(out),out)),rel=relative(source,destination);
 if(rel===''||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)))fail('MIGRATION_EXTERNAL_OUTPUT_REQUIRED');
 const env={PATH:process.env.PATH??'',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0',...(process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{})};
 const git=args=>execFileSync('git',['--no-optional-locks','-c','core.fsmonitor=false','-C',source,...args],{env,timeout:10000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
 const commit=git(['rev-parse','HEAD']).toString().trim();
 if(!/^[a-f0-9]{40}$/.test(commit)||git(['status','--porcelain=v1','--untracked-files=normal']).length)fail('MIGRATION_CLEAN_SOURCE_REQUIRED');
 const files=[];
 for(const path of recoveryKitFiles){
  const item=await lstat(join(source,path));if(!item.isFile()||item.isSymbolicLink())fail('MIGRATION_SOURCE_MISMATCH');
  const bytes=await readFile(join(source,path));if(!git(['show',commit+':'+path]).equals(bytes))fail('MIGRATION_SOURCE_MISMATCH');files.push({path,bytes});
 }
 const readme=`# 外置迁移与恢复工具：开发候选，未测试\n\n不得用于真实旧盘。本目录不含运行时、更新载荷或用户数据，也不是首装包。独立工具、可信Node/Python和备份工作区必须位于目标安装之外；目标及备份限本地NTFS。\n\n源码接口：scripts/shell-migration-cli.mjs 提供 prepare/apply/recover/status；全部要求 --development-only。prepare 参数为 --root、--workspace（新目录）、--materials、--sha256（独立可信渠道取得）、--python。后续 apply/recover 只使用原 --workspace 与外部 --python；status 只接受 --workspace。每个写入模式还要求交互确认。此接口说明不是实机执行授权。\n\n流程：先退出旧程序，准备维护与外置白名单程序备份，正常重启同一Windows主机，不再启动旧实例，再继续迁移。程序只核对同机uptime保守回退，不自动重启/杀进程，不支持克隆/虚拟机快照回退或敌对同用户写者。uptime条件不足直接拒绝，不提供强制跳过。\n\n失败后保留目标控制记录与原workspace，recover使用独立工具恢复原程序字节，不加载目标内核或目标外壳。只接受本机可信原始备份；不把别人的恢复目录当导入包。创建成功但身份尚未持久化时崩溃属于归属不明确，自动恢复拒绝，不按空文件/名称猜归属。完成迁移后的任意降级不属于此中断恢复命令。\n\n个人配置、凭据、会话、Skills、知识库和运行时不在程序备份范围；外置工作区含本机路径与程序旧字节，仅本机保留，不自动上传。空目录/时间戳等不是回滚承诺。\n\n成功返回不等于实机验收、真实模型可用或正式发布。release_ready=false。需要后续集中测试、原生Windows验证和独立审查，才能另行交付可运行测试包。\n`;
 const recoveryNotes=`\n## 中断状态与操作方向\n\nstatus 仅解码外置日志，不读取目标当前文件，也不核对本次重启条件；其 suggestedActions 是日志允许的方向，不是写入许可或可用性证明。\n\n- preparing：准备中断，只能尝试 recover；未持久化归属的对象仍会拒绝自动处理。\n- prepared / claiming / writing：可选择继续 apply 或恢复旧程序 recover；仍须重新通过全部准入检查。\n- restoring：只继续 recover，不能中途切回 apply。\n- releasing：结果方向已固定；迁移结果继续 apply，恢复结果继续 recover，不再重写程序。\n- complete / restored：不重复执行该事务，保留备份并等待另行验收。\n\n事务 state.json 使用 schema=2，逐项记录阻塞文件释放进度；仅在存在对应持久化删除意图时接受删除后中断。缺少记录的阻塞消失、释放后重新出现或无效状态组合均拒绝。不会猜测或自动转换早期未验证 schema=1 开发日志；不要手改 schema。遇到日志损坏、归属不明或关闭未确认，保留现场，不清锁或重建备份掩盖原因。\n`;
 files.push({path:'START-HERE.md',bytes:Buffer.from(readme+recoveryNotes)});
 await mkdir(destination);
 for(const {path,bytes} of files){const target=join(destination,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,bytes,{flag:'wx',mode:0o600});}
 const inventory={schema:1,kind:'external-migration-recovery-development-kit',sourceCommit:commit,verified:false,release_ready:false,files:files.map(({path,bytes})=>({path,size:bytes.length,sha256:hash(bytes)}))};
 await writeFile(join(destination,'inventory.json'),JSON.stringify(inventory,null,2)+'\n',{flag:'wx',mode:0o600});
 return {status:'assembled-unverified',sourceCommit:commit,files:inventory.files.length,release_ready:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [source,out,...extra]=process.argv.slice(2);
 if(!source||!out||extra.length){console.error('MIGRATION_ARGUMENTS_INVALID');process.exitCode=1;}
 else buildMigrationRecoveryKit(source,out).then(value=>console.log(JSON.stringify(value))).catch(()=>{console.error('MIGRATION_RECOVERY_KIT_REFUSED');process.exitCode=1;});
}
