// Pure, bounded projection of the existing installer's real events.
import {installerSteps,installerReasons,parseCommandProgress,parseFileMeasurement} from './installer-diagnostics.mjs';

export const installerGroups=Object.freeze([
 {id:'verify',title:'安装包校验',subtitle:'版本 · 完整性 · 安装目录',last:'workspace-create',steps:['package-verify','workspace-create']},
 {id:'runtime',title:'便携运行时',subtitle:'Python · Node.js · uv · Git',last:'runtime-inventory',steps:['runtime-copy','runtime-extract','runtime-inventory']},
 {id:'source',title:'固定源码',subtitle:'项目源码包 · Hermes 内核',last:'source-verify',steps:['project-init','project-bundle','project-fetch','project-checkout','project-identity','kernel-init-direct','kernel-init-proxy','kernel-probe-direct','kernel-probe-proxy','kernel-fetch-direct','kernel-fetch-proxy','kernel-checkout','kernel-identity','source-verify']},
 {id:'environment',title:'隔离安装环境',subtitle:'身份重核 · 本地部署 · 解析策略',last:'python-config',steps:['recovery-checkpoint','recovery-verify','recovery-claim','assembly-config','assembly-inspect','assembly-claim','assembly-runtime','assembly-source','assembly-versions','python-config']},
 {id:'python',title:'Python 依赖',subtitle:'锁定安装 · 一致性检查',last:'python-check',steps:['python-dependencies','python-check']},
 {id:'dashboard',title:'原生 Dashboard',subtitle:'依赖安装 · 前端构建',last:'dashboard-build',steps:['dashboard-dependencies','dashboard-build']},
 {id:'workbench',title:'Web 工作台',subtitle:'依赖安装 · 前端构建',last:'workbench-build',steps:['workbench-dependencies','workbench-build']},
 {id:'finish',title:'最终安装校验',subtitle:'文件部署 · 入口检查 · 回读确认',last:null,steps:['assembly-source-check','assembly-payload','assembly-receipt','assembly-guard','readback']},
]);

export function createGuiProgress(mode='INSTALL',now=Date.now()){
 return {status:'running',mode,startedAt:now,updatedAt:now,currentStep:null,measurement:null,
  groups:installerGroups.map(g=>({id:g.id,title:g.title,subtitle:g.subtitle,status:'pending',step:null,measurement:null})),events:[]};
}
export function projectGuiEvent(state,input,now=Date.now()){
 if(state.status!=='running'||!input||!Object.hasOwn(installerSteps,input.step)||!['started','waiting','completed','failed','progress','retry-proxy'].includes(input.state))return false;
 const event={step:input.step,state:input.state,label:installerSteps[input.step],at:now};
 if(Object.hasOwn(installerReasons,input.reason))Object.assign(event,{reason:input.reason,message:installerReasons[input.reason]});
 if(Number.isSafeInteger(input.elapsedSeconds)&&input.elapsedSeconds>=0)event.elapsedSeconds=input.elapsedSeconds;
 if(Number.isInteger(input.exitCode)&&input.exitCode>=0&&input.exitCode<=0xffffffff)event.exitCode=input.exitCode;
 if(typeof input.commandTreeExited==='boolean')event.commandTreeExited=input.commandTreeExited;
 const file=parseFileMeasurement(input.measurement);
 const git=parseCommandProgress({schema:1,...input.progress});
 if(file)event.measurement=file;
 else if(git)event.measurement={unit:'git',...git};
 const index=installerGroups.findIndex(g=>g.steps.includes(input.step));
 // The outer assembly heartbeat must not hide the nested active dependency.
 if(index>=0){
  const group=state.groups[index];
  group.step=input.step;
  if(input.state==='started'||input.state==='retry-proxy')group.measurement=null;
  if(event.measurement)group.measurement=event.measurement;
  if(input.state==='failed')group.status='failed';
  else if(input.state==='completed'&&installerGroups[index].last===input.step)group.status='completed';
  else if(input.state!=='completed')group.status='running';
  if(state.mode==='RESUME'&&input.step==='package-verify'&&input.state==='completed')state.groups[0].status='completed';
  if(state.mode==='RESUME'&&input.step==='recovery-verify'&&input.state==='completed'){
   for(const g of state.groups)if(['runtime','source'].includes(g.id))g.status='skipped';
  }
  if(input.state!=='waiting'||state.currentStep===input.step){
   if(state.currentStep!==input.step)state.measurement=null;
   state.currentStep=input.step;
   if(input.state==='started'||input.state==='retry-proxy')state.measurement=null;
   if(event.measurement)state.measurement=event.measurement;
  }
 }
 if(!['waiting','progress'].includes(input.state)){
  state.events.push(event);
  if(state.events.length>120)state.events.shift();
 }
 state.updatedAt=now;
 return true;
}
export function finishGuiProgress(state,success,now=Date.now()){
 state.status=success?'succeeded':'failed';state.finishedAt=now;state.updatedAt=now;
 if(success){for(const group of state.groups)if(group.status!=='skipped')group.status='completed';}
 else {for(const group of state.groups)if(group.status==='running')group.status='failed';}
}
