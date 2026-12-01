// Complete production package inventory through the real bundle/apply callers.
// Synthetic versions/assets/kernel observation only: NOT a released artifact,
// actual Vite/CLI build, bete0.0.1 migration, native startup or USB acceptance.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {packageFiles} from '../scripts/package-policy.mjs';
import {createShellBundle} from '../../scripts/build-shell-update.mjs';
import {BASELINE,BOOTSTRAP_PATHS,allowedShellPath,decodeBundle,hash} from '../../scripts/shell-update-policy.mjs';
import {loadOfflineUpdate} from '../../scripts/shell-update-service.mjs';
import {applyShellBundle,recoverShellUpdate,acquireShellSession,recordShellControlReady,confirmShellUpdate,shellUpdateStatus} from '../../scripts/shell-update-core.mjs';
const repository=fileURLToPath(new URL('../../',import.meta.url));
const commit='a'.repeat(40); // Explicitly synthetic source identity, never published.
const kernel={inspectKernel:async()=>BASELINE};
async function put(root,path,bytes){await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),bytes);}
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'shell-package-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const source=join(root,'source'),installed=join(root,'installed');
 const release=JSON.parse(await readFile(join(repository,'manifests/portable-release.json')));
 for(const path of packageFiles.filter(allowedShellPath))await put(source,path,await readFile(join(repository,path)));
 await put(source,'manifests/portable-release.json',JSON.stringify({...release,version:'bete0.0.2'}));
 await put(source,'workbench/dist/index.html','<script type="module" src="./assets/old.js"></script>');
 await put(source,'workbench/dist/assets/old.js','// synthetic previous asset');
 const old=decodeBundle(await createShellBundle(source,commit));
 for(const file of old.files)await put(installed,file.path,file.data);
 const inventory={schema:1,version:old.version,projectCommit:commit,files:old.files.map(({path,sha256})=>({path,sha256}))};
 await put(installed,'updates/shell-installed.json',JSON.stringify(inventory));
 const preserved=new Map();
 for(const path of BOOTSTRAP_PATHS){const bytes=await readFile(join(repository,path));preserved.set(path,bytes);await put(installed,path,bytes);}
 await put(installed,'updates/shell-bootstrap.json',JSON.stringify({schema:1,files:BOOTSTRAP_PATHS.map(path=>({path,sha256:hash(preserved.get(path))}))}));
 for(const path of ['data/sentinel','runtime/sentinel','vendor/sentinel']){const bytes=Buffer.from('synthetic-preserved:'+path);preserved.set(path,bytes);await put(installed,path,bytes);}
 await put(source,'manifests/portable-release.json',JSON.stringify({...release,version:'bete0.0.3'}));
 await rm(join(source,'workbench/dist/assets/old.js'));
 await put(source,'workbench/dist/index.html','<script type="module" src="./assets/new.js"></script>');
 await put(source,'workbench/dist/assets/new.js','// synthetic next asset');
 const bytes=await createShellBundle(source,commit),bundle=decodeBundle(bytes),path=join(root,'candidate.json');
 await writeFile(path,bytes);
 return {root,installed,old,inventory,preserved,bytes,bundle,path};
}
async function unchanged(f){for(const [path,bytes] of f.preserved)assert.deepEqual(await readFile(join(f.installed,path)),bytes,path);}
async function restored(f){
 for(const file of f.old.files)assert.deepEqual(await readFile(join(f.installed,file.path)),file.data,file.path);
 assert.deepEqual(JSON.parse(await readFile(join(f.installed,'updates/shell-installed.json'))),f.inventory);
 await assert.rejects(readFile(join(f.installed,'workbench/dist/assets/new.js')),{code:'ENOENT'});await unchanged(f);
}
test('complete builder inventory applies offline and confirms only after control-ready and lease release',async t=>{
 const f=await fixture(t);
 const expected=[...new Set([...packageFiles.filter(allowedShellPath),'manifests/portable-release.json','workbench/dist/index.html','workbench/dist/assets/new.js'])].sort();
 assert.deepEqual(f.bundle.files.map(file=>file.path).sort(),expected);
 for(const file of f.bundle.files)assert.equal(BOOTSTRAP_PATHS.includes(file.path),false);
 const offline=await loadOfflineUpdate(f.installed,f.path,hash(f.bytes));assert.deepEqual(offline.bytes,f.bytes);
 assert.equal((await applyShellBundle(f.installed,offline.bytes,kernel)).status,'installed-pending-start');
 for(const file of f.bundle.files)assert.deepEqual(await readFile(join(f.installed,file.path)),file.data,file.path);
 await unchanged(f);assert.equal((await shellUpdateStatus(f.installed)).status,'awaiting-start');
 const lease=await acquireShellSession(f.installed);
 try{await recordShellControlReady(f.installed,lease);}finally{await lease.release();}
 const ready=await shellUpdateStatus(f.installed);
 assert.equal(ready.status,'control-ready');
 await confirmShellUpdate(f.installed,ready);
 assert.equal((await shellUpdateStatus(f.installed)).status,'confirmed');await unchanged(f);
});
test('complete builder inventory explicitly rolls back and removes new asset without touching preserved roots',async t=>{
 const f=await fixture(t);await applyShellBundle(f.installed,f.bytes,kernel);
 await recoverShellUpdate(f.installed,{rollback:true});await restored(f);
});
test('complete builder inventory interrupted replacement recovers the prior full inventory',async t=>{
 const f=await fixture(t);let interrupted=0;
 await assert.rejects(applyShellBundle(f.installed,f.bytes,{...kernel,afterWrite:async path=>{if(path==='workbench/dist/assets/new.js'){interrupted++;throw new Error('synthetic-interruption');}}}),/SHELL_RECOVERY_REQUIRED/);
 assert.equal(interrupted,1);
 assert.deepEqual(await readFile(join(f.installed,'workbench/dist/assets/new.js')),f.bundle.files.find(file=>file.path==='workbench/dist/assets/new.js').data);
 await unchanged(f);
 await recoverShellUpdate(f.installed);await restored(f);
});
test('changed complete bundle fails the independently supplied offline hash before installation',async t=>{
 const f=await fixture(t);await writeFile(f.path,Buffer.concat([f.bytes,Buffer.from(' ')]));
 await assert.rejects(loadOfflineUpdate(f.installed,f.path,hash(f.bytes)),/SHELL_HASH_MISMATCH/);
 await restored(f);
});
