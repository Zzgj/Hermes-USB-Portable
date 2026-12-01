// No build/runtime dependencies: this page works before npm/Python installation.
const $=id=>document.getElementById(id);
const form=$('install-form');
let token='',snapshot=null,connected=false,pending=false,stopped=false,lastLogKey='';
try{
 token=new URLSearchParams(location.hash.slice(1)).get('token')||sessionStorage.getItem('installer-session')||'';
 if(/^[a-f0-9]{64}$/.test(token))sessionStorage.setItem('installer-session',token);
 history.replaceState(null,'',location.pathname);
}catch{}
const statusLabels={pending:'等待',running:'执行中',completed:'已完成',failed:'失败',skipped:'复用已核验材料'};
const phaseLabels={receiving:'接收对象',resolving:'解析增量',counting:'统计对象',compressing:'压缩对象',checkout:'检出文件'};
function element(tag,className,text){const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;}
function syncForm(){
 const busy=snapshot?.job?.progress.status==='running';
 const locked=busy||pending||!connected||snapshot?.closing;
 for(const input of form.querySelectorAll('input,select,button'))input.disabled=Boolean(locked);
 $('start').disabled=Boolean(locked||snapshot?.platform!=='win32'||snapshot?.job&&!(snapshot.job.result?.resumeAllowed===true&&$('mode').value==='RESUME'));
 $('close').disabled=Boolean(locked);
 $('resume-row').hidden=$('mode').value!=='RESUME';
 $('resume-work').required=$('mode').value==='RESUME';
 $('start').textContent=pending?'正在提交…':busy?'安装正在进行':$('mode').value==='RESUME'?'确认并继续安装':'确认并开始安装';
}
async function api(path,body){
 const response=await fetch(path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
 const data=await response.json();
 if(!response.ok)throw new Error(data.message||'请求未被接受。请查看当前安装状态。');
 return data;
}
function measure(value){
 if(!value)return '当前步骤没有可用总量；正在等待实际进度，不估算百分比。';
 if(value.unit==='files')return `文件 ${value.current} / ${value.total} · ${value.percent}%（当前步骤）`;
 let text=`${phaseLabels[value.phase]||'工具进度'} ${value.current} / ${value.total} · ${value.percent}%（当前阶段）`;
 if(value.receivedBytes!==undefined)text+=` · ${(value.receivedBytes/1048576).toFixed(1)} MiB`;
 if(value.bytesPerSecond!==undefined)text+=` · ${(value.bytesPerSecond/1024).toFixed(1)} KiB/s`;
 return text;
}
function render(data){
 if(stopped||snapshot&&data.revision<=snapshot.revision)return;
 snapshot=data;
 $('version').textContent=data.version;
 $('platform-note').textContent=data.platform==='win32'?'本机安装 · 不需要管理员权限 · 仅监听 127.0.0.1':'当前不是 Windows：可以查看界面，实际安装已禁用。';
 const p=data.job?.progress;
 const groups=p?.groups||data.groups.map(g=>({...g,status:'pending'}));
 $('stages').replaceChildren(...groups.map((g,index)=>{
  const row=element('article','stage');row.dataset.state=g.status;
  const body=element('div','stage-body');body.append(element('h3','',g.title),element('p','',g.step?(data.steps[g.step]||g.subtitle):g.subtitle));
  if(g.measurement)body.append(element('p','stage-measurement',measure(g.measurement)));
  const bar=element('div','stage-track'),fill=element('span','stage-fill');
  const complete=['completed','skipped'].includes(g.status);
  const percent=complete?100:g.measurement?.percent;
  bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',g.title+' · '+statusLabels[g.status]);
  bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');
  if(percent!==undefined){bar.setAttribute('aria-valuenow',String(percent));fill.style.width=percent+'%';}
  else if(g.status==='running'&&connected)bar.classList.add('indeterminate');
  bar.append(fill);body.append(bar);
  row.append(element('div','stage-index',String(index+1).padStart(2,'0')),body,element('span','stage-badge',statusLabels[g.status]));return row;
 }));
 const done=groups.filter(g=>g.status==='completed').length,skipped=groups.filter(g=>g.status==='skipped').length;
 $('phase-count').textContent=`${done} / ${groups.length} 阶段完成${skipped?` · ${skipped} 阶段复用`:''}`;
 const seconds=p?Math.max(0,Math.floor(((p.finishedAt||data.serverTime)-p.startedAt)/1000)):0;
 $('elapsed').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 const running=p?.status==='running';
 $('current-title').textContent=p?.status==='succeeded'?'安装组装完成':p?.status==='failed'?'安装已停止':p?.currentStep?data.steps[p.currentStep]:'准备你的 Hermes 工作空间';
 $('current-description').textContent=p?.status==='succeeded'?'最终安装回读已通过。接下来打开目标目录中的 P2-Workbench.bat。':p?.status==='failed'?'失败现场已保留。查看下面的原因与恢复资格，不要覆盖重装或删除锁。':running?'实时读取安装器事件。文件和 Git 进度使用真实计数；依赖安装未知总量时不显示估算百分比。':'选择安装目录与网络设置，确认后开始；打开此页面不会自动安装。';
 const track=$('current-track');track.classList.toggle('indeterminate',Boolean(running&&!p.measurement&&connected));
 track.setAttribute('role','progressbar');track.setAttribute('aria-label','当前步骤实际进度');
 if(p?.measurement){track.setAttribute('aria-valuenow',String(p.measurement.percent));$('current-fill').style.width=p.measurement.percent+'%';}
 else{track.removeAttribute('aria-valuenow');$('current-fill').style.width=p?.status==='succeeded'?'100%':'0%';}
 $('measurement').textContent=running?measure(p.measurement):p?.status==='succeeded'?'安装过程完成；Windows 功能与模型配置仍需实际使用验证。':p?.status==='failed'?'失败不是完成，进度不会自动走到 100%。':'等待开始 · 所有进度来自实际安装事件';
 const result=data.job?.result;
 $('result').hidden=!result;
 if(result){
  $('result').classList.toggle('success',result.status==='prepared-not-accepted');
  $('result').classList.toggle('error',result.status!=='prepared-not-accepted');
  const lines=result.status==='prepared-not-accepted'?['安装组装完成（尚非完整产品验收）。','目标目录：'+data.job.target,'启动入口：'+data.job.target+'\\P2-Workbench.bat']:['失败步骤：'+(data.steps[result.step]||result.step),'原因 ['+result.reason+']：'+result.message,'命令退出码：'+(result.exitCode??'未提供'),'命令进程树退出：'+(result.commandTreeExited===true?'已确认':result.commandTreeExited===false?'未确认':'无证明'),'续装资格：'+(result.resumeAllowed?'本次允许同包续装':'未获准；保留现场，不修改恢复记录')];
  if(result.recoveryReason)lines.push('恢复检查：'+result.recoveryReason);
  if(result.work)lines.push('准备目录：'+result.work);
  $('result-detail').textContent=lines.join('\n');
  $('resume-button').hidden=!result.resumeAllowed;
  $('resume-button').disabled=!connected||pending;
 }
 const events=p?.events||[];
 const logKey=(data.job?.id||0)+':'+events.length+':'+(events.at(-1)?.at||0);
 if(logKey!==lastLogKey){
  lastLogKey=logKey;
  $('events').replaceChildren(...events.map(e=>{
   const li=element('li','event');li.dataset.state=e.state;
   li.append(element('time','time',new Date(e.at).toLocaleTimeString('zh-CN',{hour12:false})),element('span','event-text',e.label+(e.message?' · '+e.message:'')),element('span','event-state',({started:'开始',completed:'完成',failed:'失败','retry-proxy':'切换代理'})[e.state]||e.state));return li;
  }));
 }
 syncForm();
}
async function poll(){
 if(stopped)return;
 try{
  const data=await api('/api/state');if(stopped)return;connected=true;
  $('connection').textContent='实时连接';$('connection').classList.remove('offline');render(data);
 }catch{
  connected=false;$('connection').textContent='连接中断 · 状态未知';$('connection').classList.add('offline');
  document.querySelectorAll('.indeterminate').forEach(node=>node.classList.remove('indeterminate'));
  $('current-description').textContent='无法取得最新状态，不代表安装已停止。不要重复安装或删除锁；保留此页面等待重新连接。';syncForm();
 }
 if(!stopped)setTimeout(poll,750);
}
form.addEventListener('submit',async event=>{
 event.preventDefault();if(pending||!connected||$('start').disabled||!form.reportValidity())return;
 pending=true;$('form-error').textContent='';syncForm();
 try{
  await api('/api/start',{mode:$('mode').value,target:$('target').value.trim(),proxyUrl:$('proxy').value.trim(),resumeWork:$('mode').value==='RESUME'?$('resume-work').value.trim():null,confirmed:$('consent').checked,requestId:crypto.randomUUID()});
  // Reconcile via GET; never automatically repeat a state-changing POST.
  render(await api('/api/state'));
 }catch(error){$('form-error').textContent=error.message+' 请等待状态同步；不会自动重发安装请求。';}
 finally{pending=false;syncForm();}
});
$('mode').addEventListener('change',()=>{ $('consent').checked=false;syncForm(); });
$('resume-button').addEventListener('click',()=>{
 if(!connected||!snapshot?.job?.result?.resumeAllowed)return;
 $('mode').value='RESUME';$('target').value=snapshot.job.target;$('resume-work').value=snapshot.job.result.work;
 $('consent').checked=false;syncForm();$('consent').focus();form.scrollIntoView({behavior:'auto',block:'start'});
});
$('close').addEventListener('click',async()=>{
 if(!connected||snapshot?.job?.progress.status==='running')return;
 try{await api('/api/close',{confirmed:true});stopped=true;connected=false;$('connection').textContent='安装器已关闭';$('current-description').textContent='本机安装服务已退出，可以关闭此页面。';syncForm();}
 catch(error){$('form-error').textContent=error.message;}
});
window.addEventListener('beforeunload',event=>{if(snapshot?.job?.progress.status==='running'){event.preventDefault();event.returnValue='';}});
if(!/^[a-f0-9]{64}$/.test(token)){
 $('connection').textContent='缺少安装会话';$('form-error').textContent='请从 Install-GUI.vbs 打开安装界面；不要手动拼接页面地址。';syncForm();
}else{syncForm();void poll();}
