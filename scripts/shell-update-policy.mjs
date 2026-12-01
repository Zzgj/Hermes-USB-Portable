// Protocol 1 bootstrap: kept outside the replaceable shell payload.
import {createHash} from 'node:crypto';
export const REPOSITORY='Zzgj/Hermes-USB-Portable';
export const BASELINE='28044757aabd34010bd9f5f3e3f82b0906b46241';
export const MAX_BUNDLE=64*1024*1024;
export const BOOTSTRAP_PATHS=['Update-Shell.bat','P2-Workbench.bat','launch.bat','scripts/start-p2-workbench.ps1','scripts/open-hermes.ps1','scripts/start-web-workbench.ps1',...['policy','core','network','service','cli','start','host'].map(name=>'scripts/shell-update-'+name+'.mjs')];
export const hash=data=>createHash('sha256').update(data).digest('hex');
export const fail=code=>{throw new Error(code);};
export const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const version=/^bete(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/;
export const validVersion=v=>typeof v==='string'&&version.test(v);
export function compareVersions(a,b){
 if(!validVersion(a)||!validVersion(b))fail('SHELL_VERSION_INVALID');
 const x=a.slice(4).split('.').map(Number),y=b.slice(4).split('.').map(Number);
 for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i]?1:-1;
 return 0;
}
export function validRelease(r){
 return object(r)&&r.schema===1&&r.product==='Hermes-USB-Portable'&&validVersion(r.version)&&r.channel==='test'&&
  r.hermesCommit===BASELINE&&r.shellProtocol===1&&r.updateCapability==='shell-v1'&&r.release_ready===false&&
  object(r.distribution)&&r.distribution.kind==='github-releases'&&r.distribution.repository===REPOSITORY;
}
export function allowedShellPath(path){
 if(BOOTSTRAP_PATHS.includes(path))return false;
 if(typeof path==='string'&&/(^|\/)(?:\.env(?:\..*)?|\.npmrc|\.gitconfig|auth\.json|credentials?)(?:\/|$)/i.test(path))return false;
 if(typeof path!=='string'||path.length>240||!path.split('/').every(p=>/^[A-Za-z0-9_.-]+$/.test(p)&&p!=='.'&&p!=='..'&&!p.endsWith('.')&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p)))return false;
 return ['manifests/portable-release.json','P2-Workbench.bat','scripts/start-p2-workbench.ps1','workbench/hermes-compatibility.json'].includes(path)||
  /^workbench\/scripts\/[a-z0-9-]+\.(mjs|py|json)$/.test(path)||
  /^workbench\/dist\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(html|js|css|svg|png|woff2)$/.test(path)||
  /^docs\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.md$/.test(path);
}
export function decodeBundle(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length>MAX_BUNDLE)fail('SHELL_BUNDLE_INVALID');
 let b;try{b=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail('SHELL_BUNDLE_INVALID');}
 if(!object(b)||b.schema!==1||b.kind!=='hermes-shell-update'||b.protocol!==1||!validVersion(b.version)||b.hermesCommit!==BASELINE||
  !/^[a-f0-9]{40}$/.test(b.projectCommit)||b.channel!=='test'||b.release_ready!==false||typeof b.notes!=='string'||b.notes.length>4000||
  !Array.isArray(b.files)||b.files.length<2||b.files.length>2000)fail('SHELL_BUNDLE_INVALID');
 const seen=new Set(),layout=new Map();let total=0;
 const files=b.files.map(f=>{
  if(!object(f)||!allowedShellPath(f.path)||seen.has(f.path.toLowerCase())||!Number.isSafeInteger(f.size)||f.size<0||f.size>8*1024*1024||
   !/^[a-f0-9]{64}$/.test(f.sha256)||typeof f.content!=='string'||f.content.length>12*1024*1024)fail('SHELL_BUNDLE_INVALID');
  const parts=f.path.split('/');for(let i=1;i<=parts.length;i++){
   const name=parts.slice(0,i).join('/'),identity=name+'|'+(i<parts.length?'dir':'file');
   if(layout.has(name.toLowerCase())&&layout.get(name.toLowerCase())!==identity)fail('SHELL_BUNDLE_INVALID');layout.set(name.toLowerCase(),identity);
  }
  seen.add(f.path.toLowerCase());const data=Buffer.from(f.content,'base64');total+=data.length;
  if(data.toString('base64')!==f.content||data.length!==f.size||hash(data)!==f.sha256||total>48*1024*1024)fail('SHELL_BUNDLE_INVALID');
  return {path:f.path,data,sha256:f.sha256};
 });
 const release=files.find(f=>f.path==='manifests/portable-release.json'),index=files.find(f=>f.path==='workbench/dist/index.html');
 if(!release||!index)fail('SHELL_BUNDLE_INVALID');
 let identity;try{identity=JSON.parse(release.data);}catch{fail('SHELL_BUNDLE_INVALID');}
 if(!validRelease(identity)||identity.version!==b.version)fail('SHELL_BUNDLE_INVALID');
 const assets=[...index.data.toString('utf8').matchAll(/(?:src|href)=["'](?:\/|\.\/)?assets\/([A-Za-z0-9_.-]+)["']/g)];
 if(!assets.some(m=>m[1].endsWith('.js'))||assets.some(m=>!files.some(f=>f.path==='workbench/dist/assets/'+m[1])))fail('SHELL_BUNDLE_INVALID');
 return {...b,files,release:identity};
}
