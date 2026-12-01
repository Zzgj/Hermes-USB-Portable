import {Panel} from './Panel';
import {useShellUpdate} from '../hooks/useShellUpdate';
import {shellUpdateCopy as copy} from '../data/mockData';
interface ShellUpdatePanelProps{readonly identity:string;}
export function ShellUpdatePanel({identity}:ShellUpdatePanelProps){
 const update=useShellUpdate(identity),s=update.status,disabled=!update.canUse||update.pending;
 const installation=update.installation,installationPhase=installation?.status??'unknown';
 const reason=s?.reason&&Object.hasOwn(copy.failures,s.reason)?copy.failures[s.reason as keyof typeof copy.failures]:null;
 return <Panel title={copy.title} className="mb-5">
  <p>{copy.help}</p>
  <p>{copy.offline}</p>
  <p className="my-3" role="status">{update.pending?copy.pending:s?.phase==='staged'?copy.staged:s?.phase==='available'?copy.available+s.latestVersion:s?.phase==='no-release'?copy.noRelease:s?.phase==='failed'?copy.failed:s?copy.current+(s.currentVersion??copy.unknown):copy.unread}</p>
  <p className="my-3" role="status">{copy.installationTitle}{copy.installationStates[installationPhase]}{installation?.version&&<span>{copy.versionSeparator+installation.version}</span>}</p>
  {s?.phase==='failed'&&reason&&<p role="alert">{reason}</p>}
  {update.failed&&<p role="alert">{update.unavailable?copy.unavailable:copy.unconfirmed}</p>}
  <div className="flex flex-wrap gap-2">
   <button className="button" disabled={disabled} onClick={()=>void update.act('status')}>{copy.status}</button>
   <button className="button" disabled={disabled} onClick={()=>void update.act('check')}>{copy.check}</button>
   <button className="button" disabled={disabled||!update.canStage} onClick={()=>void update.act('stage')}>{copy.stage}</button>
  </div>
  {s?.phase==='available'&&!update.canStage&&<p className="mt-3">{copy.stageBlocked}</p>}
  <div className="my-3">
   <label><input type="checkbox" checked={update.automaticEnabled} disabled={!update.canUse} onChange={event=>update.setAutomaticEnabled(event.currentTarget.checked)}/> {copy.automatic}</label>
   <p>{copy.automaticHelp}</p>
  </div>
  {['awaiting-start','control-ready','recovery-required'].includes(installationPhase)&&<div className="mt-3">
   <p>{copy.confirm}</p><p>{copy.recovery}</p>
  </div>}
  {s?.phase==='staged'&&<div className="mt-3" role="note">
   <p>{copy.install}</p>
   <p>{copy.confirm}</p>
   <p>{copy.recovery}</p>
  </div>}
 </Panel>;
}
