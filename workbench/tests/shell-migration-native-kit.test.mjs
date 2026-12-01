import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {buildNativeMigrationKit} from '../../scripts/build-shell-migration-native-kit.mjs';
import {runNativeMigrationCheck} from '../../scripts/check-shell-migration-native.mjs';
const repo=fileURLToPath(new URL('../../',import.meta.url)),gitSource=process.env.MIGRATION_GIT_SOURCE??repo;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
async function owned(t){const root=await mkdtemp(join(tmpdir(),'native-migration-kit-'));t.after(()=>rm(root,{recursive:true,force:true}));return root;}
test('native kit real builder packages exact sources and pinned legacy fixture without target or runtime',async t=>{
 const root=await owned(t),out=join(root,'kit'),result=await buildNativeMigrationKit(gitSource,out);
 const inventory=JSON.parse(await readFile(join(out,'inventory.json')));
 assert.equal(result.status,'test-kit-built-not-native-verified');assert.equal(result.canApply,false);assert.equal(inventory.release_ready,false);assert.equal(result.files,inventory.files.length);
 for(const entry of inventory.files){const bytes=await readFile(join(out,entry.path));assert.equal(bytes.length,entry.size);assert.equal(hash(bytes),entry.sha256);if(entry.path.startsWith('scripts/'))assert.deepEqual(bytes,await readFile(join(repo,entry.path)));}
 assert.equal(inventory.files.some(entry=>entry.path.startsWith('runtime/')||entry.path.startsWith('data/')),false);
 const checker=await import(pathToFileURL(join(out,'scripts/check-shell-migration-native.mjs')).href),fixture=await checker.readNativeFixtureSources();
 assert.equal(fixture.files.length,result.legacyFiles);
 const path=join(out,'fixtures/legacy-static/workbench/scripts/launch-managed.mjs');await writeFile(path,'// changed synthetic kit fixture');
 await assert.rejects(checker.readNativeFixtureSources(),{message:'NATIVE_FIXTURE_CHANGED'});
});
test('native kit refuses overwrite, relative paths and source-tree output',async t=>{
 const root=await owned(t),out=join(root,'existing');await mkdir(out);await writeFile(join(out,'sentinel'),'KEEP');
 await assert.rejects(buildNativeMigrationKit(gitSource,out),{code:'EEXIST'});assert.equal(await readFile(join(out,'sentinel'),'utf8'),'KEEP');
 await assert.rejects(buildNativeMigrationKit(gitSource,'relative-kit'),{message:'NATIVE_KIT_ABSOLUTE_PATH_REQUIRED'});
 await assert.rejects(buildNativeMigrationKit(gitSource,join(repo,'forbidden-native-kit')),{message:'NATIVE_KIT_EXTERNAL_OUTPUT_REQUIRED'});
});
test('native gate refuses missing approval and non-Windows before allocating fixtures',async t=>{
 const root=await owned(t),before=await readdir(root);
 await assert.rejects(runNativeMigrationCheck({scratch:root}),{message:'NATIVE_APPROVAL_REQUIRED'});
 if(process.platform!=='win32')await assert.rejects(runNativeMigrationCheck({approved:true,python:'/synthetic/python',scratch:root}),{message:'NATIVE_WINDOWS_REQUIRED'});
 assert.deepEqual(await readdir(root),before);
});
test('built kit actual CLI on Linux refuses native execution without opening target or creating a fixture',{skip:process.platform!=='linux'},async t=>{
 const root=await owned(t),out=join(root,'kit'),scratch=join(root,'scratch');await mkdir(scratch);await buildNativeMigrationKit(gitSource,out);
 let error;try{execFileSync(process.execPath,[join(out,'scripts/check-shell-migration-native.mjs'),'--approved','--python','/synthetic/python','--scratch',scratch],{env:{},timeout:10000,stdio:['ignore','pipe','pipe']});}catch(caught){error=caught;}
 assert.equal(error?.status,1);assert.deepEqual(JSON.parse(error.stdout),{schema:1,status:'refused',reason:'NATIVE_WINDOWS_REQUIRED',canApply:false,release_ready:false});assert.deepEqual(await readdir(scratch),[]);assert.equal(error.stderr.length,0);
});
