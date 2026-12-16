import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {changes,notify} from './indexnow.mjs';

const origin='https://events.c3agency.it/';
const path='creator/esempio/index.html';
const url=origin+'creator/esempio/';
const html='<link rel="canonical" href="'+url+'">';
const hash=createHash('sha256').update(html).digest('hex');
const env={GITHUB_REF:'refs/heads/main',INDEXNOW_ENABLED:'true',INDEXNOW_KEY:'example-key',INDEXNOW_DELTA:JSON.stringify([[path,hash]])};
const rejectNetwork=()=>{throw Error('Richiesta inattesa')};

test('Disattivato senza consenso oppure fuori main',async()=>{
  for(const settings of [{},{...env,INDEXNOW_ENABLED:'false'},{...env,GITHUB_REF:'refs/heads/test'}])
    assert.equal(await notify(settings,rejectNetwork),0);
});
test('Niente invio iniziale, bozze, duplicati o pagine invariate',()=>{
  const old={'index.html':{hash}};
  const current={...old,[path]:{hash},'servizi/test/index.html':{hash}};
  assert.deepEqual(changes({},current),[]);
  assert.deepEqual(changes(old,current),[[path,hash]]);
  assert.deepEqual(changes(current,current),[]);
});
test('Percorsi non permessi bloccati prima della rete',async()=>{
  for(const p of ['../test','https://example.org','creator.html?id=x','servizi/test/index.html'])
    await assert.rejects(notify({...env,INDEXNOW_DELTA:JSON.stringify([[p,hash]])},rejectNetwork),/Percorso/);
});
for(const issue of ['key','sitemap','stale','noindex','ok']){
  test('Risposta simulata '+issue,async()=>{
    let sent=0;
    async function mock(u,options){
      assert.equal(options.redirect,'error');
      if(u===origin+env.INDEXNOW_KEY+'.txt')return new Response(issue==='key'?'wrong':env.INDEXNOW_KEY);
      if(u===origin+'sitemap.xml')return new Response(issue==='sitemap'?'':'<loc>'+url+'</loc>');
      if(u===url)return new Response(issue==='stale'?'old':html,{headers:{'X-Robots-Tag':issue==='noindex'?'noindex':'index'}});
      assert.equal(u,'https://api.indexnow.org/indexnow');
      assert.deepEqual(JSON.parse(options.body).urlList,[url]);
      sent++;
      return new Response('',{status:202});
    }
    if(issue==='ok')assert.equal(await notify(env,mock),1);
    else await assert.rejects(notify(env,mock));
    assert.equal(sent,issue==='ok'?1:0);
  });
}
