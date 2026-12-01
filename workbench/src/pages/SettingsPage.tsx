
import {Panel} from '../components/Panel';
import {updateCopy} from '../data/mockData';
import {useEntryCapabilities} from '../hooks/useEntryCapabilities';
import {EntryCapabilitiesPanel} from '../components/EntryCapabilitiesPanel';
import {NativeEntryPanel} from '../components/NativeEntryPanel';
import {useNativeEntry} from '../hooks/useNativeEntry';
import {ShellUpdatePanel} from '../components/ShellUpdatePanel';
interface SettingsPageProps {readonly demo?:boolean;readonly managementToken?:string;}

/** Shell updates use fixed releases; the kernel channel remains explicitly unavailable. */
export function SettingsPage({managementToken}:SettingsPageProps){
 const entryToken=managementToken??'';
 const{rows,loading,failed,inspect}=useEntryCapabilities(entryToken);
 const native=useNativeEntry(entryToken);
 return <>
  <div className="page-heading"><div><h1>{updateCopy.centerTitle}</h1><p>{updateCopy.noAutoApply}</p></div></div>
  <ShellUpdatePanel key={entryToken} identity={entryToken}/>
  {[{title:updateCopy.kernelTitle,help:updateCopy.kernelHelp}].map(channel=>
   <Panel key={channel.title} title={channel.title} className="mb-5">
    <p>{channel.help}</p>
    <p role="status" className="my-3">{updateCopy.unavailable}</p>
    <button className="button" disabled>{updateCopy.checkButton}</button>
   </Panel>)}
  <EntryCapabilitiesPanel rows={rows} loading={loading} failed={failed} canInspect={Boolean(entryToken.trim())} onInspect={()=>void inspect()}/>
  <NativeEntryPanel key={entryToken} status={native.status} pending={native.pending} failed={native.failed} failure={native.failure} canInspect={native.canInspect} onRefresh={()=>void native.refresh()} onAction={action=>void native.act(action)}/>
 </>;
}
