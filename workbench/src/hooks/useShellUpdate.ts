import {useCallback,useEffect,useRef,useState} from 'react';
import {requestShellUpdate,requestShellInstallation,type ShellStatus,type ShellInstallation} from '../domain/shell-update';
const CHECK_INTERVAL=6*60*60*1000,RETRY_INTERVAL=15*60*1000;
export function useShellUpdate(identity:string){
 const owner=useRef({identity,generation:0});if(owner.current.identity!==identity)owner.current={identity,generation:owner.current.generation+1};const generation=owner.current.generation;
 const mounted=useRef(true),request=useRef<AbortController|null>(null);
 const [value,setValue]=useState({generation,status:null as ShellStatus|null,installation:null as ShellInstallation|null,pending:false,failed:false,unavailable:false});
 const [automatic,setAutomatic]=useState({generation,enabled:false});
 const observed=useRef({generation,phase:'',canStage:false});
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;request.current?.abort();request.current=null;};},[identity]);
 const act=useCallback(async(action:'status'|'check'|'stage')=>{
  if(!mounted.current||!identity.trim()||request.current||owner.current.generation!==generation)return 'skipped';
  if(action==='stage'&&(observed.current.generation!==generation||!observed.current.canStage))return 'skipped';
  const controller=new AbortController();request.current=controller;
  const current=()=>mounted.current&&request.current===controller&&owner.current.generation===generation;
  setValue(v=>({...v,generation,pending:true,failed:false,unavailable:false}));
  const timer=setTimeout(()=>controller.abort(),action==='stage'?240000:30000);
  try{
   // A read failure must not turn a confirmed download response into an
   // ambiguous mutation failure. Missing installation evidence disables stage.
   const [status,installation]=await Promise.all([requestShellUpdate(identity,action,controller.signal),requestShellInstallation(identity,controller.signal).catch(()=>null)]);
   if(current()){
    const canStage=status.phase==='available'&&installation!==null&&installation.version===status.currentVersion&&['baseline','confirmed','restored'].includes(installation.status);
    observed.current={generation,phase:status.phase,canStage};setValue({generation,status,installation,pending:false,failed:false,unavailable:false});
   }
   return status.reason==='SHELL_BOOTSTRAP_REQUIRED'?'unavailable':status.phase==='failed'?'failed':'complete';
  }
  catch(error){
   controller.abort();const unavailable=error instanceof Error&&error.message==='SHELL_UNAVAILABLE';
   if(current()){observed.current={generation,phase:'',canStage:false};setValue({generation,status:null,installation:null,pending:false,failed:true,unavailable});}
   return unavailable?'unavailable':'failed';
  }
  finally{clearTimeout(timer);if(current())request.current=null;}
 },[identity,generation]);
 const automaticEnabled=automatic.generation===generation&&automatic.enabled;
 const setAutomaticEnabled=useCallback((enabled:boolean)=>{if(owner.current.generation===generation)setAutomatic({generation,enabled});},[generation]);
 useEffect(()=>{
  if(!automaticEnabled||!identity.trim())return;
  let stopped=false,failures=0,timer:ReturnType<typeof setTimeout>;
  const schedule=(delay:number)=>{if(!stopped)timer=setTimeout(()=>void tick(),delay);};
  const tick=async()=>{
   if(stopped||owner.current.generation!==generation)return;
   if(request.current){schedule(60000);return;}
   if(observed.current.generation===generation&&['available','staged'].includes(observed.current.phase)){schedule(CHECK_INTERVAL);return;}
   if(typeof navigator!=='undefined'&&!navigator.onLine){schedule(RETRY_INTERVAL);return;}
   const result=await act('check');if(stopped||owner.current.generation!==generation)return;
   if(result==='unavailable'){setAutomaticEnabled(false);return;}
   if(result==='skipped'){schedule(60000);return;}
   failures=result==='failed'?Math.min(failures+1,6):0;
   schedule(failures?Math.min(CHECK_INTERVAL,RETRY_INTERVAL*2**(failures-1)):CHECK_INTERVAL);
  };
  schedule(0);
  return()=>{stopped=true;clearTimeout(timer);};
 },[automaticEnabled,identity,generation,act,setAutomaticEnabled]);
 return {...(value.generation===generation?value:{status:null,installation:null,pending:false,failed:false,unavailable:false}),canUse:Boolean(identity.trim()),canStage:observed.current.generation===generation&&observed.current.canStage,act,automaticEnabled,setAutomaticEnabled};
}
