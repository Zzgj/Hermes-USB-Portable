// Offline test-kit builder. No target parameter, installs, downloads or runtime execution.
import {readFile,writeFile,mkdir,realpath,lstat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {dirname,join,resolve,isAbsolute,relative,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const source=fileURLToPath(new URL('../',import.meta.url));
const referenceHash='26201cb176b5bc1e209d3459d8e17d9db2b4e92fd3bea5980acfb415a153a7bb';
const hash=data=>createHash('sha256').update(data).digest('hex');
const fail=reason=>{throw new Error(reason);};
const modules=['scripts/check-shell-migration-native.mjs','scripts/shell-migration-inspect.mjs','scripts/shell-migration-reader.mjs','scripts/shell-migration-windows-transport.mjs','scripts/shell-migration-windows-reader.py','manifests/shell-migration-bete001.json'];
export async function buildNativeMigrationKit(gitSource,out){
 if(!isAbsolute(gitSource)||!isAbsolute(out))fail('NATIVE_KIT_ABSOLUTE_PATH_REQUIRED');
 const parent=await realpath(dirname(out)),destination=join(parent,relative(dirname(out),out)),sourceRoot=await realpath(source),gitRoot=await realpath(gitSource);
 for(const root of [sourceRoot,gitRoot]){const rel=relative(root,destination);if(rel===''||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))fail('NATIVE_KIT_EXTERNAL_OUTPUT_REQUIRED');}
 const referenceBytes=await readFile(join(source,'manifests/shell-migration-bete001.json'));
 if(hash(referenceBytes)!==referenceHash)fail('NATIVE_REFERENCE_CHANGED');
 const reference=JSON.parse(referenceBytes),files=[];
 for(const path of modules){const file=join(source,path),info=await lstat(file);if(!info.isFile()||info.isSymbolicLink())fail('NATIVE_KIT_SOURCE_INVALID');files.push({path,bytes:await readFile(file)});}
 const env={...process.env,GIT_NO_REPLACE_OBJECTS:'1',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_TERMINAL_PROMPT:'0'};
 for(const entry of reference.files){
  const bytes=execFileSync('git',['-C',gitRoot,'show',reference.projectCommit+':'+entry.path],{env,maxBuffer:2*1024*1024,timeout:10000,stdio:['ignore','pipe','pipe']});
  const normalized=entry.comparison==='utf8-lf'?Buffer.from(new TextDecoder('utf-8',{fatal:true}).decode(bytes).replace(/\r\n/g,'\n')):bytes;
  if(hash(normalized)!==entry.sha256)fail('NATIVE_FIXTURE_CHANGED');files.push({path:'fixtures/legacy-static/'+entry.path,bytes});
 }
 const instructions=`# Windows只读迁移隔离验收工具（不是安装包）\n\n本工具只新建合成测试目录，没有真实安装根目录参数；不迁移、不安装、不更新旧盘。\n需要可信外部Node与完整Python安装；不包含运行时，不要使用待迁移实例内部的运行时。仅本地NTFS。\n在独立工具目录中，使用可信Node执行：\n\nnode scripts/check-shell-migration-native.mjs --approved --python C:\\TrustedPython\\python.exe --scratch C:\\OwnedTestScratch\n\n将示例路径换为已获准、确实存在的外部解释器和测试父目录。scratch中仅创建随机migration-native-*子目录，成功后删除；失败时保留合成现场，不按文件名清理其他目录。不要在原U盘安装目录解压此工具。\nfixtures/legacy-static仅为固定旧版本的测试字节，禁止执行其中旧入口；data/.env由测试生成合成哨兵，没有用户配置。\n成功仅覆盖正常读取、阻塞标记、私密收据路径拒绝、篡改静态代码拒绝、默认Windows拒绝；不证明重解析点竞态、路径别名、强杀、维护停机或迁移恢复，canApply/release_ready保持false。\n需要核对独立渠道提供的整个工具包SHA256；inventory只证明文件一致性，不是独立真实性证明。输出保存为本机测试证据；没有自动上传。\n`;
 files.push({path:'START-HERE.md',bytes:Buffer.from(instructions)});
 const inventory={schema:1,kind:'migration-native-test-kit',legacyCommit:reference.projectCommit,legacyReferenceSha256:referenceHash,canApply:false,release_ready:false,files:files.map(({path,bytes})=>({path,size:bytes.length,sha256:hash(bytes)}))};
 // New directory only. Failure never overwrites an old kit or removes unknown paths.
 await mkdir(destination);
 for(const {path,bytes} of files){const target=join(destination,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,bytes,{flag:'wx'});}
 await writeFile(join(destination,'inventory.json'),JSON.stringify(inventory,null,2)+'\n',{flag:'wx'});
 return {schema:1,status:'test-kit-built-not-native-verified',files:inventory.files.length,legacyFiles:reference.files.length,canApply:false,release_ready:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{const [gitSource,out,...extra]=process.argv.slice(2);if(!gitSource||!out||extra.length)fail('NATIVE_KIT_USAGE');console.log(JSON.stringify(await buildNativeMigrationKit(gitSource,out)));}
 catch(error){console.log(JSON.stringify({schema:1,status:'refused',reason:/^NATIVE_[A-Z_]+$/.test(error?.message??'')?error.message:'NATIVE_KIT_BUILD_FAILED',canApply:false,release_ready:false}));process.exitCode=1;}
}
