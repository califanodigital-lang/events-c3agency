import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {publishKey} from './indexnow-key.mjs';
import {plan,notify} from './indexnow.mjs';

const env={GITHUB_REF:'refs/heads/main',INDEXNOW_KEY:'example-test-only',C3_INDEXNOW_MODE:'verify'};
async function scratch(t){
  const dir=await mkdtemp(join(tmpdir(),'events-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  return dir;
}
test('Off, modalità sconosciuta e branch di prova non scrivono file',async t=>{
  const dir=await scratch(t);
  for(const item of [{},{...env,C3_INDEXNOW_MODE:'off'},{...env,GITHUB_REF:'refs/heads/example'}])
    assert.equal(await publishKey(dir,item),false);
  assert.deepEqual(await readdir(dir),[]);
});
test('Verifica pubblica solo la chiave e non invia notifiche',async t=>{
  const dir=await scratch(t);
  assert.equal(await publishKey(dir,env),true);
  assert.equal(await readFile(join(dir,env.INDEXNOW_KEY+'.txt'),'utf8'),env.INDEXNOW_KEY);
  assert.equal(await notify({...env,INDEXNOW_ENABLED:'false'},()=>assert.fail()),0);
  await assert.rejects(publishKey(dir,env),/conflitti/);
});
test('Chiavi assenti o percorsi non validi non scrivono file',async t=>{
  const dir=await scratch(t);
  for(const key of ['', '../example','short','a'.repeat(129)])
    await assert.rejects(publishKey(dir,{...env,INDEXNOW_KEY:key}),/Chiave/);
  assert.deepEqual(await readdir(dir),[]);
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
