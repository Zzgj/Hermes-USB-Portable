// External maintenance entry. Not included in installed shell or old ZIP.
import {createInterface} from 'node:readline/promises';
import {resolve,isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readPlain} from './shell-update-core.mjs';
import {MATERIALS_LIMIT} from './shell-migration-materials.mjs';
import {migrationPayload} from './shell-migration-plan.mjs';
import {prepareLegacyShellMigration,applyLegacyShellMigration,recoverLegacyShellMigration,legacyMigrationStatus} from './shell-migration-transaction.mjs';
const fail=code=>{throw new Error(code);};
const recoveryHints={
 MIGRATION_REBOOT_UNCONFIRMED:'没有取得所需同机重启证据。不要启动目标实例，也不要反复重试或手工改日志；保留原工作区，核对准备记录和重启条件。',
 MIGRATION_PREPARATION_INCOMPLETE:'准备未完成，不能应用更新。仅可在满足重启条件后使用同一工作区走 recover；归属缺证仍会拒绝自动恢复。',
 MIGRATION_RESTORE_REQUIRED:'事务已进入恢复旧程序方向，只能继续 recover，不能切回 apply。',
 MIGRATION_FINISH_REQUIRED:'新程序写入已完成且正在释放阻塞，只能继续 apply 收尾；recover 不提供已完成版本降级。',
 MIGRATION_ALREADY_FINISHED:'该事务已记录结束，不重复写入。status 只查看日志；目标当前可用性仍需另行验收。',
 MIGRATION_CONTROL_CHANGED:'阻塞记录缺失、被替换或与释放日志不符，已停止自动处理。保留现场交由人工审阅，不补造标记或删除其他锁。',
 MIGRATION_AMBIGUOUS_CREATION:'目标文件已存在但缺少持久化归属，不能猜测它属于本次事务。保留现场，不手工删除后重试。',
 MIGRATION_JOURNAL_INVALID:'外置事务记录不完整、格式不兼容或不一致。不要编辑 JSON 绕过检查，也不要换用他人的恢复工作区。',
 MIGRATION_JOURNAL_CHANGED:'事务记录在本次操作期间发生变化，已停止。确认其他协调器已正常退出，保留原记录再审阅。',
 MIGRATION_CLOSE_UNCONFIRMED:'未能确认全部句柄或子进程关闭，不能当成安全完成。保留原日志和阻塞记录，不立即启动安装入口。',
 MIGRATION_BACKUP_EXISTS:'prepare 必须使用新建工作区；已有工作区不得覆盖。原事务应通过 status 查看，再按其状态处理。',
};
export function migrationFailureMessage(error){
 const reason=/^MIGRATION_[A-Z_]{1,64}$/.test(error?.message??'')?error.message:'MIGRATION_OPERATION_FAILED';
 const hint=recoveryHints[reason]??'保留外置备份与目标阻塞记录，不删除锁、不覆盖或格式化；禁止改用 git pull 绕过。';
 return '迁移未完成：'+reason+'。'+hint;
}
function reportStatus(status,log){
 log(JSON.stringify(status));
 log('以上仅为外置日志状态，未读取目标当前文件、未核对本次重启条件，不等于安装已验证可用。');
 log(status.suggestedActions.length?'日志允许的后续方向：'+status.suggestedActions.join(' / ')+'；实际操作仍须重新核对全部准入条件。':'日志已结束，不再执行本事务的 apply/recover；备份继续保留。');
}
export function parseMigrationArguments(args){
 const mode=args[0];if(!['prepare','apply','recover','status'].includes(mode))fail('MIGRATION_USAGE');
 const values={};let developmentOnly=false;
 for(let i=1;i<args.length;i++){
  const key=args[i];
  if(key==='--development-only'){if(developmentOnly)fail('MIGRATION_USAGE');developmentOnly=true;continue;}
  if(!['--root','--workspace','--materials','--sha256','--python'].includes(key)||Object.hasOwn(values,key)||!args[i+1]||args[i+1].startsWith('--'))fail('MIGRATION_USAGE');
  values[key]=args[++i];
 }
 const expected=mode==='prepare'?['--root','--workspace','--materials','--sha256','--python']:mode==='status'?['--workspace']:['--workspace','--python'];
 if(!developmentOnly||Object.keys(values).length!==expected.length||expected.some(key=>!Object.hasOwn(values,key))||expected.filter(key=>key!=='--sha256').some(key=>!isAbsolute(values[key])))fail('MIGRATION_USAGE');
 if(mode==='prepare'&&!/^[a-f0-9]{64}$/.test(values['--sha256']))fail('MIGRATION_USAGE');
 return {mode,root:values['--root'],workspace:values['--workspace'],materials:values['--materials'],pin:values['--sha256'],options:{python:values['--python'],developmentOnly}};
}
export async function runLegacyMigration(args,prompt,{log=console.log}={}){
 try{
  const input=parseMigrationArguments(args),{mode,root,workspace,materials,pin,options}=input;
  if(mode==='status'){reportStatus(await legacyMigrationStatus(workspace),log);return;}
  log('开发候选，尚未测试或获准用于真实旧盘。仅供后续明确批准的独立测试安装；不自动重启、结束进程或运行模型。');
  log('工具、Node、Python和备份目录必须在目标安装外。工作目录必须为可信的本机NTFS，不支持克隆主机、虚拟机快照恢复或并发手工修改。');
  if(mode==='prepare'){
   const {summary}=migrationPayload(await readPlain(materials,MATERIALS_LIMIT),pin);
   log('准备阶段会保存白名单程序备份并留下启动阻塞记录。只读识别不证明现有程序已退出。');
   log('正常退出旧程序后准备维护，再正常重启同一台Windows；重启后不要打开旧安装，应及时继续迁移。系统刚启动不足120秒时不允许准备。');
   if(await prompt.question('确认准备目标版本，输入 PREPARE '+summary.targetVersion+'：')!=='PREPARE '+summary.targetVersion)return;
   const result=await prepareLegacyShellMigration(root,workspace,materials,pin,options);log(JSON.stringify(result));
   log('维护准备记录已保存。尚未写入新外壳；下一阶段需要同机正常重启证据。保留本外置目录和原安装，不删锁或格式化。');
  }else{
   const status=await legacyMigrationStatus(workspace),word=mode==='apply'?'APPLY':'RESTORE';
   reportStatus(status,log);
   if(!status.suggestedActions.includes(mode)){
    if(!status.recoveryRequired)fail('MIGRATION_ALREADY_FINISHED');
    if(mode==='recover')fail('MIGRATION_FINISH_REQUIRED');
    fail(status.status==='preparing'?'MIGRATION_PREPARATION_INCOMPLETE':'MIGRATION_RESTORE_REQUIRED');
   }
   log('目标版本：'+status.targetVersion+'；记录状态：'+status.status+'。仅接受此机器产生的可信原始备份，不导入他人的恢复目录。');
   if(await prompt.question('确认'+(mode==='apply'?'迁移':'恢复旧程序')+'，输入 '+word+' '+status.transaction+'：')!==word+' '+status.transaction)return;
   log(JSON.stringify(await (mode==='apply'?applyLegacyShellMigration:recoverLegacyShellMigration)(workspace,options)));
   log('文件操作已返回，备份继续保留；不代表Windows验收或发布通过，未自动启动任何入口。');
  }
 }finally{prompt.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const prompt=createInterface({input:process.stdin,output:process.stdout});
 runLegacyMigration(process.argv.slice(2),prompt).catch(error=>{
  console.error(migrationFailureMessage(error));
  process.exitCode=1;
 });
}
