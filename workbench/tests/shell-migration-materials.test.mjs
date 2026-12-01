// Off-target materials only. No installed instance, real runtime or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm,stat} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {packageFiles} from '../scripts/package-policy.mjs';
import {BOOTSTRAP_PATHS,allowedShellPath,hash} from '../../scripts/shell-update-policy.mjs';
import {createShellBundle} from '../../scripts/build-shell-update.mjs';
import {createMigrationMaterials,decodeMigrationMaterials} from '../../scripts/shell-migration-materials.mjs';
import {buildMigrationMaterials} from '../../scripts/build-shell-migration-materials.mjs';
const repository=fileURLToPath(new URL('../../',import.meta.url));
const reference=await readFile(join(repository,'manifests/shell-migration-bete001.json'));
const targetRelease=JSON.parse(await readFile(join(repository,'manifests/portable-release.json'),'utf8'));
async function fixture(t,withGit=false){
 const base=await mkdtemp(join(tmpdir(),'migration-materials-'));t.after(()=>rm(base,{recursive:true,force:true}));const source=join(base,'source');
 const put=async(path,data)=>{await mkdir(dirname(join(source,path)),{recursive:true});await writeFile(join(source,path),data);};
 const paths=[...new Set([...packageFiles.filter(allowedShellPath),...BOOTSTRAP_PATHS,'manifests/portable-release.json'])];
 for(const path of paths)await put(path,await readFile(join(repository,path)));
 await put('workbench/dist/index.html','<script src="./assets/app.js"></script>');await put('workbench/dist/assets/app.js','// synthetic build asset');
 let commit='a'.repeat(40);
 if(withGit){
  const env={PATH:process.env.PATH??'',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',...(process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{})};
  const git=args=>execFileSync('git',['-C',source,...args],{env,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  git(['init','--quiet','-b','fixture']);git(['add','--all']);git(['-c','user.name=Synthetic Fixture','-c','user.email=fixture@localhost','-c','commit.gpgsign=false','commit','--quiet','-m','synthetic local source']);commit=git(['rev-parse','HEAD']).trim();
 }
 const shell=await createShellBundle(source,commit),bootstrap=[];
 for(const path of BOOTSTRAP_PATHS)bootstrap.push({path,data:await readFile(join(source,path))});
 const artifact=join(base,'shell.json');await writeFile(artifact,shell);
 return {base,source,artifact,shell,bootstrap,put,commit};
}
test('materials bind full shell, fixed legacy reference and immutable startup without granting apply',async t=>{
 const f=await fixture(t),bytes=createMigrationMaterials(reference,f.shell,f.bootstrap),result=decodeMigrationMaterials(bytes,hash(bytes));
 assert.equal(result.projectCommit,f.commit);assert.equal(result.fromVersion,'bete0.0.1');assert.equal(result.targetVersion,targetRelease.version);
 assert.equal(result.bootstrapFiles,BOOTSTRAP_PATHS.length);assert.equal(result.canApply,false);assert.equal(result.writerAvailable,false);assert.equal(result.shellSha256,hash(f.shell));
});
test('materials require independent pin and reject tampering or attempted writer authorization',async t=>{
 const f=await fixture(t),bytes=createMigrationMaterials(reference,f.shell,f.bootstrap);
 for(const pin of [undefined,'',hash(bytes).toUpperCase()])assert.throws(()=>decodeMigrationMaterials(bytes,pin),/MIGRATION_TRUST_REQUIRED/);
 assert.throws(()=>decodeMigrationMaterials(Buffer.concat([bytes,Buffer.from(' ')]),hash(bytes)),/MIGRATION_MATERIALS_HASH_MISMATCH/);
 for(const field of ['canApply','writerAvailable','release_ready']){const value=JSON.parse(bytes);value[field]=true;const changed=Buffer.from(JSON.stringify(value));assert.throws(()=>decodeMigrationMaterials(changed,hash(changed)),/MIGRATION_MATERIALS_INVALID/);}
});
test('materials reject missing or duplicate bootstrap and private payload paths',async t=>{
 const f=await fixture(t);
 assert.throws(()=>createMigrationMaterials(reference,f.shell,f.bootstrap.slice(1)),/MIGRATION_BOOTSTRAP_INCOMPLETE/);
 const duplicate=[...f.bootstrap];duplicate[1]=duplicate[0];assert.throws(()=>createMigrationMaterials(reference,f.shell,duplicate),/MIGRATION_BOOTSTRAP_INVALID/);
 const privatePath=[...f.bootstrap];privatePath[0]={path:'data/.env',data:Buffer.from('synthetic')};assert.throws(()=>createMigrationMaterials(reference,f.shell,privatePath),/MIGRATION_BOOTSTRAP_INVALID/);
});
test('materials reject altered old reference, mixed entry generations and incomplete shell inventory',async t=>{
 const f=await fixture(t);
 assert.throws(()=>createMigrationMaterials(Buffer.concat([reference,Buffer.from(' ')]),f.shell,f.bootstrap),/MIGRATION_REFERENCE_CHANGED/);
 const mixed=f.bootstrap.map(f=>f.path==='launch.bat'?{...f,data:Buffer.from('mixed generation')}:f);
 assert.throws(()=>createMigrationMaterials(reference,f.shell,mixed),/MIGRATION_ENTRY_MISMATCH/);
 const value=JSON.parse(f.shell);value.files=value.files.filter(f=>f.path!=='workbench/scripts/control-server.mjs');
 assert.throws(()=>createMigrationMaterials(reference,Buffer.from(JSON.stringify(value)),f.bootstrap),/MIGRATION_PAYLOAD_INCOMPLETE/);
});
test('real builder uses fixed Git bootstrap bytes despite a changed checkout; output round-trips without overwrite',async t=>{
 const f=await fixture(t,true),out=join(f.base,'materials');await f.put('launch.bat','uncommitted changed entry');
 const result=await buildMigrationMaterials(f.source,f.artifact,hash(f.shell),out),bytes=await readFile(join(out,result.file));
 assert.deepEqual(decodeMigrationMaterials(bytes,result.sha256),Object.fromEntries(Object.entries(result).filter(([key])=>key!=='file')));
 assert.equal(await readFile(join(out,result.file+'.sha256'),'utf8'),result.sha256+'  '+result.file+'\n');
 const packed=JSON.parse(bytes);assert.deepEqual(Buffer.from(packed.bootstrap.find(f=>f.path==='launch.bat').content,'base64'),f.bootstrap.find(f=>f.path==='launch.bat').data);
 await assert.rejects(buildMigrationMaterials(f.source,f.artifact,hash(f.shell),out),{code:'EEXIST'});assert.deepEqual(await readFile(join(out,result.file)),bytes);
});
test('real builder rejects wrong pin, wrong source content and in-source output before output creation',async t=>{
 const f=await fixture(t,true),out=join(f.base,'refused');
 await assert.rejects(buildMigrationMaterials(f.source,f.artifact,'0'.repeat(64),out),/MIGRATION_MATERIALS_HASH_MISMATCH/);
 await assert.rejects(stat(out),{code:'ENOENT'});
 await assert.rejects(buildMigrationMaterials(f.source,f.artifact,hash(f.shell),join(f.source,'output')),/MIGRATION_EXTERNAL_OUTPUT_REQUIRED/);
 const value=JSON.parse(f.shell),file=value.files.find(f=>f.path==='workbench/scripts/control-server.mjs'),data=Buffer.from('// altered source');
 Object.assign(file,{size:data.length,sha256:hash(data),content:data.toString('base64')});const altered=Buffer.from(JSON.stringify(value));await writeFile(f.artifact,altered);
 await assert.rejects(buildMigrationMaterials(f.source,f.artifact,hash(altered),out),/MIGRATION_SOURCE_MISMATCH/);
 await assert.rejects(stat(out),{code:'ENOENT'});
});
