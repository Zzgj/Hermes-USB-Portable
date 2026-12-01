import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {PassThrough,Writable} from 'node:stream';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createWindowsReaderTransport,connectWindowsReader,validateWindowsReaderPaths,openWindowsMigrationRoot} from '../../scripts/shell-migration-windows-transport.mjs';
import {inspectLegacyShellMigration} from '../../scripts/shell-migration-inspect.mjs';
const timing={timeoutMs:100,closeTimeoutMs:100,lifetimeMs:2000};
function host(handler){
 const child=new EventEmitter();child.stdout=new PassThrough();child.requests=[];child.kills=0;child.exited=false;
 child.finish=(code=0,signal=null)=>{if(child.exited)return;child.exited=true;child.stdout.end();child.emit('close',code,signal);};
 child.reply=(request,result)=>child.stdout.write(JSON.stringify({schema:1,id:request.id,ok:true,result})+'\n');
 child.kill=()=>{child.kills++;queueMicrotask(()=>child.finish(null,'SIGTERM'));return true;};
 child.stdin=new Writable({write(chunk,encoding,callback){const request=JSON.parse(chunk.toString());child.requests.push(request);queueMicrotask(()=>handler(request,child));callback();}});
 return child;
}
const normal=(request,child)=>{
 if(request.op==='open')child.reply(request,{opened:true,filesystem:'NTFS'});
 else if(request.op==='close'){child.reply(request,{closed:true});queueMicrotask(()=>child.finish());}
 else if(request.op==='stat')child.reply(request,null);
 else child.reply(request,{content:Buffer.from('synthetic').toString('base64'),identity:{dev:'1',ino:'9007199254740993',size:9,mtimeMs:'132999999999999999',ctimeMs:'132999999999999998',nlink:1,directory:false,reparse:false}});
};
test('Windows reader actual transport handshake decodes bytes and lossless identities then confirms clean close',async()=>{
 const child=host(normal),reader=await connectWindowsReader(child,'C:\\Portable',timing);
 const result=await reader.read('workbench/dist/index.html',100);
 assert.equal(result.bytes.toString(),'synthetic');assert.equal(result.identity.ino,'9007199254740993');
 assert.equal(await reader.stat('missing'),null);await reader.close();assert.equal(child.kills,0);assert.equal(child.exited,true);
 assert.deepEqual(child.requests.map(r=>r.op),['open','read','stat','close']);
});
test('Windows paths reject target runtimes, network/device namespaces, traversal and ADS',()=>{
 validateWindowsReaderPaths('E:\\Portable','C:\\Trusted\\python.exe','C:\\Kit\\reader.py');
 for(const [root,python,script] of [
  ['E:\\Portable','e:\\portable\\runtime\\python.exe','C:\\Kit\\reader.py'],
  ['E:\\Portable','C:\\Trusted\\python.exe','E:\\Portable\\reader.py'],
  ['\\\\server\\share\\Portable','C:\\Trusted\\python.exe','C:\\Kit\\reader.py'],
  ['E:\\Portable\\..','C:\\Trusted\\python.exe','C:\\Kit\\reader.py'],
  ['E:\\Portable','C:\\Trusted\\python.exe:stream','C:\\Kit\\reader.py'],
 ])assert.throws(()=>validateWindowsReaderPaths(root,python,script),/MIGRATION_EXTERNAL_READER_REQUIRED/);
});
test('Windows reader remains opt-in and Linux inspector refuses the explicit Windows route',async()=>{
 await assert.rejects(openWindowsMigrationRoot('C:\\Portable'),/MIGRATION_CONFINED_READER_UNAVAILABLE/);
 if(process.platform!=='win32')await assert.rejects(inspectLegacyShellMigration('C:\\Portable',{experimentalWindowsPython:'C:\\Trusted\\python.exe'}),/MIGRATION_CONFINED_READER_UNAVAILABLE/);
});
test('wrong response id aborts only the owned host and does not expose its payload',async()=>{
 const child=host((request,c)=>c.stdout.write(JSON.stringify({schema:1,id:request.id+1,ok:false,reason:'SYNTHETIC_PRIVATE'})+'\n'));
 const transport=createWindowsReaderTransport(child,timing);
 await assert.rejects(transport.request('open',{root:'C:\\Portable'}),/MIGRATION_PROTOCOL_INVALID/);
 await assert.rejects(transport.close(),/MIGRATION_CLOSE_UNCONFIRMED/);assert.ok(child.kills>=1);assert.equal(child.exited,true);
});
test('unknown error categories cannot escape the protocol allowlist',async()=>{
 const child=host((request,c)=>c.stdout.write(JSON.stringify({schema:1,id:request.id,ok:false,reason:'SYNTHETIC_PRIVATE'})+'\n'));
 const transport=createWindowsReaderTransport(child,timing);
 await assert.rejects(transport.request('open',{root:'C:\\Portable'}),{message:'MIGRATION_PROTOCOL_INVALID'});
 await assert.rejects(transport.close(),/MIGRATION_CLOSE_UNCONFIRMED/);
});
test('stalled response times out and concurrent request refuses without a second write',async()=>{
 const child=host(()=>{}),transport=createWindowsReaderTransport(child,{...timing,timeoutMs:20});
 const pending=assert.rejects(transport.request('open',{root:'C:\\Portable'}),/MIGRATION_READER_TIMEOUT/);
 await assert.rejects(transport.request('stat',{path:'missing'}),/MIGRATION_READER_BUSY/);await pending;
 await assert.rejects(transport.close(),/MIGRATION_CLOSE_UNCONFIRMED/);assert.equal(child.requests.length,1);
});
test('oversized protocol frame is rejected before parsing',async()=>{
 const child=host((request,c)=>c.stdout.write(Buffer.alloc(12*1024*1024+1,65))),transport=createWindowsReaderTransport(child,timing);
 await assert.rejects(transport.request('open',{root:'C:\\Portable'}),/MIGRATION_PROTOCOL_INVALID/);
 await assert.rejects(transport.close(),/MIGRATION_CLOSE_UNCONFIRMED/);
});
test('malformed body and reparse metadata are refused by the production reader decoder',async()=>{
 for(const bad of ['base64','reparse']){
  const child=host((request,c)=>{
   if(request.op!=='read')return normal(request,c);
   c.reply(request,{content:bad==='base64'?'%%%%':'QQ==',identity:{dev:'1',ino:'2',size:1,mtimeMs:'1',ctimeMs:'1',nlink:1,directory:false,reparse:bad==='reparse'}});
  });
  const reader=await connectWindowsReader(child,'C:\\Portable',timing);
  await assert.rejects(reader.read('workbench/dist/index.html',100),/MIGRATION_PROTOCOL_INVALID/);
  await assert.rejects(reader.close(),/MIGRATION_CLOSE_UNCONFIRMED/);
 }
});
test('close acknowledgement without successful process exit is not reported as clean',async()=>{
 const child=host((request,c)=>{if(request.op!=='close')return normal(request,c);c.reply(request,{closed:true});queueMicrotask(()=>c.finish(1,null));});
 const reader=await connectWindowsReader(child,'C:\\Portable',timing);
 await assert.rejects(reader.close(),/MIGRATION_CLOSE_UNCONFIRMED/);assert.equal(child.exited,true);
});
test('an acknowledged but stuck host is terminated and still reports cleanup unconfirmed',async()=>{
 const child=host((request,c)=>{if(request.op!=='close')return normal(request,c);c.reply(request,{closed:true});});
 const reader=await connectWindowsReader(child,'C:\\Portable',{...timing,closeTimeoutMs:20});
 await assert.rejects(reader.close(),/MIGRATION_CLOSE_UNCONFIRMED/);assert.equal(child.exited,true);assert.equal(child.kills,1);
});
test('handshake failure keeps cleanup uncertainty visible with a sanitized cause',async()=>{
 const child=host((request,c)=>c.stdout.write(JSON.stringify({schema:1,id:request.id,ok:false,reason:'SYNTHETIC_PRIVATE'})+'\n'));
 child.kill=()=>{child.kills++;return false;};
 try{
  await assert.rejects(connectWindowsReader(child,'C:\\Portable',{...timing,closeTimeoutMs:20}),error=>{
   assert.equal(error.message,'MIGRATION_CLOSE_UNCONFIRMED');
   assert.equal(error.cause?.message,'MIGRATION_PROTOCOL_INVALID');
   assert.equal((String(error)+String(error.cause)).includes('SYNTHETIC_PRIVATE'),false);return true;
  });
  assert.equal(child.exited,false);assert.ok(child.kills>=1);assert.deepEqual(child.requests.map(r=>r.op),['open']);
 }finally{child.finish(null,'FIXTURE_CLEANUP');}
});
test('kill without close stays unconfirmed and repeated close does not retry',async()=>{
 const child=host((request,c)=>{if(request.op!=='close')return normal(request,c);c.reply(request,{closed:true});});
 child.kill=()=>{child.kills++;return false;};
 const reader=await connectWindowsReader(child,'C:\\Portable',{...timing,closeTimeoutMs:20});
 try{
  const closing=reader.close();await assert.rejects(closing,/MIGRATION_CLOSE_UNCONFIRMED/);
  assert.equal(child.exited,false);assert.equal(child.kills,1);
  assert.equal(reader.close(),closing);await assert.rejects(reader.close(),/MIGRATION_CLOSE_UNCONFIRMED/);assert.equal(child.kills,1);
 }finally{child.finish(null,'FIXTURE_CLEANUP');}
});
test('stream error cannot be repaired by a later valid close frame and zero exit',async()=>{
 for(const stream of ['stdin','stdout']){
  let injected=0,frames=0;
  const child=host((request,c)=>{
   if(request.op!=='close')return normal(request,c);
   injected++;c[stream].emit('error',new Error('SYNTHETIC_PRIVATE'));
   frames++;c.reply(request,{closed:true});queueMicrotask(()=>c.finish(0,null));
  });
  child.kill=()=>{child.kills++;return false;};
  const reader=await connectWindowsReader(child,'C:\\Portable',timing);
  await assert.rejects(reader.close(),{message:'MIGRATION_CLOSE_UNCONFIRMED'});
  assert.equal(injected,1);assert.equal(frames,1);assert.equal(child.exited,true);assert.ok(child.kills>=1);
 }
});
test('real missing-executable spawn through the production connector returns only fixed errors',async()=>{
 const root=await mkdtemp(join(tmpdir(),'migration-spawn-failure-'));
 try{
  const child=spawn(join(root,'missing-reader-executable'),[],{cwd:root,env:{},stdio:['pipe','pipe','ignore'],shell:false});
  let exit,spawnError;child.once('close',(code,signal)=>{exit={code,signal};});child.once('error',error=>{spawnError=error.code;});
  await assert.rejects(connectWindowsReader(child,'C:\\Portable',timing),error=>{
   assert.equal(error.message,'MIGRATION_CLOSE_UNCONFIRMED');
   assert.equal(error.cause?.message,'MIGRATION_READER_START_FAILED');
   assert.equal(String(error.cause).includes(root),false);return true;
  });
  assert.equal(spawnError,'ENOENT');assert.equal(child.pid,undefined);assert.ok(exit);assert.notEqual(exit.code,0);assert.equal(exit.signal,null);
 }finally{await rm(root,{recursive:true,force:true});}
});
