// Offline, off-target packaging only: combines a pinned shell artifact with
// bootstrap bytes read from that artifact's exact Git commit. Never imports it.
import {readFile,realpath,mkdir,writeFile} from 'node:fs/promises';
import {resolve,relative,isAbsolute,dirname,basename,join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readPlain} from './shell-update-core.mjs';
import {BOOTSTRAP_PATHS,MAX_BUNDLE,decodeBundle,hash} from './shell-update-policy.mjs';
import {createMigrationMaterials,decodeMigrationMaterials} from './shell-migration-materials.mjs';
const fail=code=>{throw new Error(code);};
export async function buildMigrationMaterials(source,artifact,trustedSha256,out){
 if(![source,artifact,out].every(value=>typeof value==='string'&&isAbsolute(value))||!/^[a-f0-9]{64}$/.test(trustedSha256??''))fail('MIGRATION_ARGUMENTS_INVALID');
 source=await realpath(source);out=resolve(out);const parent=await realpath(dirname(out));
 const destination=join(parent,basename(out)),rel=relative(source,destination);
 if(rel===''||(rel!=='..'&&!rel.startsWith('..'+sep)&&!isAbsolute(rel)))fail('MIGRATION_EXTERNAL_OUTPUT_REQUIRED');
 const shellBytes=await readPlain(artifact,MAX_BUNDLE);
 if(hash(shellBytes)!==trustedSha256)fail('MIGRATION_MATERIALS_HASH_MISMATCH');
 const shell=decodeBundle(shellBytes);
 const environment={PATH:process.env.PATH??'',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0',...(process.platform==='win32'?{SystemRoot:process.env.SystemRoot??'C:\\Windows'}:{})};
 const git=args=>execFileSync('git',['--no-optional-locks','-c','core.fsmonitor=false','-C',source,...args],{env:environment,timeout:10000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
 if(git(['rev-parse',shell.projectCommit+'^{commit}']).toString().trim()!==shell.projectCommit)fail('MIGRATION_SOURCE_MISMATCH');
 // Verify every non-generated payload against Git, not the mutable checkout.
 for(const file of shell.files)if(!file.path.startsWith('workbench/dist/')&&!git(['show',shell.projectCommit+':'+file.path]).equals(file.data))fail('MIGRATION_SOURCE_MISMATCH');
 const bootstrap=BOOTSTRAP_PATHS.map(path=>({path,data:git(['show',shell.projectCommit+':'+path])}));
 const reference=await readFile(new URL('../manifests/shell-migration-bete001.json',import.meta.url));
 const bytes=createMigrationMaterials(reference,shellBytes,bootstrap),pin=hash(bytes),report=decodeMigrationMaterials(bytes,pin);
 // Never overwrite previous candidates. Partial output remains diagnostic evidence.
 await mkdir(destination);
 const name='hermes-migration-materials-bete0.0.1-to-'+shell.version+'.json';
 await writeFile(join(destination,name),bytes,{flag:'wx',mode:0o600});
 await writeFile(join(destination,name+'.sha256'),pin+'  '+name+'\n',{flag:'wx',mode:0o600});
 await writeFile(join(destination,'READ-ME-FIRST.txt'),'MATERIALS ONLY — NO MIGRATION WRITER INCLUDED. Do not install or copy these files onto a live portable instance.\nUse only with a separately qualified external migration/recovery tool; the current development implementation is not verified or cleared for real installations. Materials do not establish that old services have stopped.\nChecksum trust must come from an independently verified publisher channel, not this sidecar alone.\n',{flag:'wx',mode:0o600});
 if(!(await readPlain(join(destination,name),96*1024*1024)).equals(bytes))fail('MIGRATION_OUTPUT_CHANGED');
 return {...report,file:name};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{const [source,artifact,pin,out,...extra]=process.argv.slice(2);if(extra.length)fail('MIGRATION_ARGUMENTS_INVALID');console.log(JSON.stringify(await buildMigrationMaterials(source,artifact,pin,out)));}
 catch(error){console.error(/^MIGRATION_[A-Z_]+$/.test(error?.message??'')?error.message:'MIGRATION_MATERIALS_BUILD_REFUSED');process.exitCode=1;}
}
