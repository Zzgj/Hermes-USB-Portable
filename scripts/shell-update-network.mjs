// GitHub is the protocol-1 publisher trust root. No arbitrary feeds or credentials.
import {REPOSITORY,MAX_BUNDLE,validVersion,compareVersions,hash,fail} from './shell-update-policy.mjs';
export const API='https://api.github.com/repos/'+REPOSITORY;
export async function fetchReleaseBytes(url,limit,{fetcher=fetch,signal,asset=false,timeout=20000}={}){
 const controller=new AbortController(),cancel=()=>controller.abort();signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();
 const timer=setTimeout(cancel,timeout);let rejectAbort;
 const aborted=new Promise((_,reject)=>{rejectAbort=()=>reject(new Error('SHELL_DOWNLOAD_REFUSED'));controller.signal.addEventListener('abort',rejectAbort,{once:true});});
 try{
  if(controller.signal.aborted)fail('SHELL_DOWNLOAD_REFUSED');
  for(let redirects=0;redirects<3;redirects++){
   const target=new URL(url);
   if(target.protocol!=='https:'||target.username||target.password||target.port||target.hash||
    !(target.origin==='https://api.github.com'&&target.pathname.startsWith('/repos/'+REPOSITORY+'/')||asset&&redirects>0&&target.hostname==='release-assets.githubusercontent.com'))fail('SHELL_DOWNLOAD_REFUSED');
   const response=await Promise.race([fetcher(target.href,{headers:{Accept:asset?'application/octet-stream':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},redirect:'manual',credentials:'omit',signal:controller.signal}),aborted]);
   if([301,302,303,307,308].includes(response.status)){
    void response.body?.cancel().catch(()=>{});if(!asset)fail('SHELL_DOWNLOAD_REFUSED');url=new URL(response.headers.get('location')??'',url).href;continue;
   }
   if(!response.ok||!response.body)fail('SHELL_DOWNLOAD_REFUSED');
   if(Number(response.headers.get('content-length')??0)>limit){void response.body.cancel().catch(()=>{});fail('SHELL_DOWNLOAD_TOO_LARGE');}
   const reader=response.body.getReader(),chunks=[];let length=0;
   try{while(true){const {value,done}=await Promise.race([reader.read(),aborted]);if(done)break;length+=value.byteLength;if(length>limit)fail('SHELL_DOWNLOAD_TOO_LARGE');chunks.push(Buffer.from(value));}}
   finally{void reader.cancel().catch(()=>{});reader.releaseLock();}
   return Buffer.concat(chunks,length);
  }
  fail('SHELL_DOWNLOAD_REFUSED');
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);controller.signal.removeEventListener('abort',rejectAbort);}
}
export function selectRelease(rows,current){
 if(!Array.isArray(rows)||rows.length>100)fail('SHELL_RELEASE_INVALID');const found=[];
 for(const r of rows){
  if(!r||r.draft!==false||r.prerelease!==true||r.immutable!==true||!Number.isSafeInteger(r.id)||r.id<1||!validVersion(r.tag_name)||
   compareVersions(r.tag_name,current)<=0||!/^[a-f0-9]{40}$/.test(r.target_commitish)||!Array.isArray(r.assets))continue;
  const matches=r.assets.filter(a=>a?.name===`hermes-shell-${r.tag_name}.json`);if(matches.length!==1)continue;const a=matches[0];
  if(a.state!=='uploaded'||!Number.isSafeInteger(a.id)||a.id<1||!Number.isSafeInteger(a.size)||a.size<1||a.size>MAX_BUNDLE||!/^sha256:[a-f0-9]{64}$/.test(a.digest))continue;
  found.push({releaseId:r.id,assetId:a.id,version:r.tag_name,projectCommit:r.target_commitish,size:a.size,sha256:a.digest.slice(7)});
 }
 found.sort((a,b)=>compareVersions(b.version,a.version));
 if(found.length>1&&found[0].version===found[1].version)fail('SHELL_RELEASE_INVALID');return found[0]??null;
}
export async function checkRelease(current,options={}){
 const bytes=await fetchReleaseBytes(API+'/releases?per_page=100',2*1024*1024,options);return selectRelease(JSON.parse(bytes),current);
}
export async function recheckRelease(candidate,current,options={}){
 if(!candidate||!Number.isSafeInteger(candidate.releaseId)||candidate.releaseId<1)fail('SHELL_RELEASE_INVALID');
 const raw=JSON.parse(await fetchReleaseBytes(API+'/releases/'+candidate.releaseId,2*1024*1024,options));
 const fresh=selectRelease([raw],current);if(!fresh||JSON.stringify(fresh)!==JSON.stringify(candidate))fail('SHELL_RELEASE_CHANGED');
 let ref=JSON.parse(await fetchReleaseBytes(API+'/git/ref/tags/'+candidate.version,16384,options)).object;
 for(let n=0;n<3&&ref?.type==='tag';n++){
  if(!/^[a-f0-9]{40}$/.test(ref.sha))fail('SHELL_RELEASE_INVALID');
  ref=JSON.parse(await fetchReleaseBytes(API+'/git/tags/'+ref.sha,16384,options)).object;
 }
 if(ref?.type!=='commit'||ref.sha!==candidate.projectCommit)fail('SHELL_RELEASE_CHANGED');return fresh;
}
export async function downloadRelease(candidate,current,options={}){
 await recheckRelease(candidate,current,options);
 const bytes=await fetchReleaseBytes(API+'/releases/assets/'+candidate.assetId,MAX_BUNDLE,{...options,asset:true,timeout:120000});
 if(bytes.length!==candidate.size||hash(bytes)!==candidate.sha256)fail('SHELL_HASH_MISMATCH');return bytes;
}
