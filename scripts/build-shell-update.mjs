// Build only replaceable shell files. The protocol-1 recovery bootstrap is excluded.
import {readFile,readdir,lstat,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {packageFiles} from '../workbench/scripts/package-policy.mjs';
import {allowedShellPath,validRelease,decodeBundle,hash} from './shell-update-policy.mjs';
import {readPlain} from './shell-update-core.mjs';
export async function createShellBundle(root,commit){
 const release=JSON.parse(await readPlain(join(root,'manifests/portable-release.json'),4096));
 if(!validRelease(release)||!/^[a-f0-9]{40}$/.test(commit))throw new Error('SHELL_SOURCE_INVALID');
 const paths=new Set([...packageFiles.filter(allowedShellPath),'manifests/portable-release.json']);
 async function collect(path){const item=await lstat(join(root,path));if(item.isSymbolicLink())throw new Error('SHELL_LINK_REJECTED');if(item.isDirectory()){for(const name of await readdir(join(root,path)))await collect(path+'/'+name);}else{if(!item.isFile()||!allowedShellPath(path))throw new Error('SHELL_SOURCE_INVALID');paths.add(path);}}
 await collect('workbench/dist');
 const files=[];for(const path of [...paths].sort()){const bytes=await readPlain(join(root,path),8*1024*1024);files.push({path,size:bytes.length,sha256:hash(bytes),content:bytes.toString('base64')});}
 const bundle={schema:1,kind:'hermes-shell-update',protocol:1,version:release.version,hermesCommit:release.hermesCommit,projectCommit:commit,channel:'test',release_ready:false,notes:'测试渠道外壳更新；内核、运行时和用户数据保持不变。',files};
 const bytes=Buffer.from(JSON.stringify(bundle));decodeBundle(bytes);return bytes;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const [rootArg,outArg,...extra]=process.argv.slice(2);if(!rootArg||!outArg||extra.length)throw new Error();const root=resolve(rootArg),out=resolve(outArg),rel=relative(root,out);
  if(rel===''||(!rel.startsWith('..')&&!isAbsolute(rel)))throw new Error('SHELL_EXTERNAL_OUTPUT_REQUIRED');
  const commit=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
  if(execFileSync('git',['-C',root,'status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'}))throw new Error('SHELL_CLEAN_SOURCE_REQUIRED');
  // Rebuild ignored dist before assigning the source identity; never install tools.
  const workbench=join(root,'workbench');
  execFileSync(process.execPath,[join(workbench,'node_modules/typescript/bin/tsc'),'--noEmit'],{cwd:workbench,stdio:'inherit'});
  execFileSync(process.execPath,[join(workbench,'node_modules/vite/bin/vite.js'),'build','--emptyOutDir'],{cwd:workbench,stdio:'inherit'});
  if(execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==commit||execFileSync('git',['-C',root,'status','--porcelain=v1','--untracked-files=all'],{encoding:'utf8'}))throw new Error('SHELL_BUILD_CHANGED_SOURCE');
  const bytes=await createShellBundle(root,commit),bundle=decodeBundle(bytes);await mkdir(out);
  const name=`hermes-shell-${bundle.version}.json`;await writeFile(join(out,name),bytes,{flag:'wx'});await writeFile(join(out,name+'.sha256'),hash(bytes)+'  '+name+'\n',{flag:'wx'});
  console.log(JSON.stringify({version:bundle.version,projectCommit:commit,file:name,sha256:hash(bytes),release_ready:false}));
 }catch{console.error('Shell update packaging refused. Preserve any partial output; nothing published.');process.exitCode=1;}
}
