import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {run,readKey} from './indexnow-key.mjs';
import {plan} from './indexnow.mjs';
const env={GITHUB_REF:'refs/heads/main',C3_INDEXNOW_MODE:'verify'};
const key='a'.repeat(32);
const noNetwork=()=>assert.fail('Richiesta inattesa');
async function scratch(t){
  const dir=await mkdtemp(join(tmpdir(),'events-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  return dir;
}
test('Off e branch di prova ignorano il file e non inviano',async t=>{
  const dir=await scratch(t);
  for(const item of [{},{...env,C3_INDEXNOW_MODE:'off'},{...env,GITHUB_REF:'refs/heads/test'}])
    assert.equal(await run('verify',dir,item,noNetwork),0);
  assert.deepEqual(await readdir(dir),[]);
});
test('La verifica riutilizza il file e non produce notifiche',async t=>{
  const dir=await scratch(t);
  await writeFile(join(dir,key+'.txt'),key);
  assert.equal(await readKey(dir),key);
  for(const action of ['verify','notify'])assert.equal(await run(action,dir,{...env,INDEXNOW_ENABLED:'true'},noNetwork),0);
  assert.deepEqual(await readdir(dir),[key+'.txt']);
});
test('Rifiuta file assente, difforme o duplicato',async t=>{
  const dir=await scratch(t);
  await assert.rejects(readKey(dir),/unico/);
  await writeFile(join(dir,key+'.txt'),'invalid');
  await assert.rejects(readKey(dir),/contenuto/);
  await writeFile(join(dir,'b'.repeat(32)+'.txt'),'b'.repeat(32));
  await assert.rejects(readKey(dir),/unico/);
});
test('La notifica richiede il file pubblicato e non invia con chiave errata',async t=>{
  const dir=await scratch(t);
  await writeFile(join(dir,key+'.txt'),key);
  const config={...env,INDEXNOW_ENABLED:'true',C3_INDEXNOW_MODE:'notify',INDEXNOW_DELTA:JSON.stringify([['index.html','b'.repeat(64)]])};
  let calls=0;
  await assert.rejects(run('notify',dir,config,async (url,options)=>{
    calls++;
    assert.equal(url,'https://events.c3agency.it/'+key+'.txt');
    assert.equal(options.method,undefined);
    return new Response('wrong');
  }),/Verifica chiave/);
  assert.equal(calls,1);
});
test('Solo modifiche a pagine valide e solo in modalità di invio',async t=>{
  const dir=await scratch(t);
  const a={'index.html':{hash:'a'.repeat(64)}};
  const b={...a,'creator/ospite/index.html':{hash:'b'.repeat(64)},'admin.html':{hash:'d'.repeat(64)}};
  const target=join(dir,'output');
  const config={GITHUB_OUTPUT:target,INDEXNOW_ENABLED:'true'};
  await plan(a,b,{...config,INDEXNOW_ENABLED:'false'});
  await plan(a,a,config);
  await plan({},b,config);
  assert.deepEqual(await readdir(dir),[]);
  await plan(a,b,config);
  assert.equal(await readFile(target,'utf8'),'delta='+JSON.stringify([['creator/ospite/index.html','b'.repeat(64)]])+'\n');
});
