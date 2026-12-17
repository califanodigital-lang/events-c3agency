import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {appendFile} from 'node:fs/promises';

const host='events.c3agency.it';
const origin='https://'+host+'/';
import {publishedServices} from './service-guides.mjs';
const approvedPaths=new Set([...publishedServices].map(slug=>'servizi/'+slug+'/index.html'));
const validPath=/^(?:(?:creator|panel)\/[a-z0-9]+(?:-[a-z0-9]+)*\/)?index\.html$/;
const allowed=path=>approvedPaths.has(path)||validPath.test(path);
const digest=/^[a-f0-9]{64}$/;
const urlFor=path=>origin+path.slice(0,-'index.html'.length);

export function changes(previous,current){
  // Missing history must never turn a temporary outage into a bulk submission.
  if(!digest.test(previous?.['index.html']?.hash))return [];
  return Object.entries(current).filter(([path,row])=>
    allowed(path)&&digest.test(row.hash)&&previous[path]?.hash!==row.hash
  ).map(([path,row])=>[path,row.hash]);
}

export async function plan(previous,current,env=process.env){
  if(env.INDEXNOW_ENABLED!=='true'||!env.GITHUB_OUTPUT)return;
  const delta=changes(previous,current);
  if(delta.length>100){console.warn('IndexNow sospeso: oltre 100 URL.');return}
  if(delta.length)await appendFile(env.GITHUB_OUTPUT,'delta='+JSON.stringify(delta)+'\n');
}

export async function notify(env=process.env,request=fetch,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
  if(env.INDEXNOW_ENABLED!=='true'||env.GITHUB_REF!=='refs/heads/main')return 0;
  const key=env.INDEXNOW_KEY;
  if(!/^[a-zA-Z0-9-]{8,128}$/.test(key||''))throw Error('Chiave IndexNow non configurata');
  const delta=JSON.parse(env.INDEXNOW_DELTA||'[]');
  if(!Array.isArray(delta)||delta.length>100)throw Error('Lotto non valido');
  if(!delta.length)return 0;
  for(const [path,hash] of delta){
    if(!allowed(path)||!digest.test(hash))throw Error('Percorso o hash non valido');
  }
  async function get(url){
    const res=await request(url,{redirect:'error',signal:AbortSignal.timeout(12000)});
    if(res.status!==200||/noindex|\bnone\b/i.test(res.headers.get('x-robots-tag')||''))throw Error('Risorsa non disponibile');
    return res.text();
  }
  const keyLocation=origin+key+'.txt';
  if((await get(keyLocation)).trim()!==key)throw Error('Verifica chiave fallita');
  // Only retry reads of stale public content. Never repeat the submission.
  async function fresh(url,accept){
    const delays=env.INDEXNOW_WAIT_FOR_CACHE==='true'?[0,10000,30000,60000]:[0];
    for(const delay of delays){
      if(delay)await wait(delay);
      const content=await get(url);
      if(accept(content))return content;
    }
    throw Error('Versione attesa non disponibile: '+url);
  }
  await fresh(origin+'sitemap.xml',s=>delta.every(([path])=>s.includes('<loc>'+urlFor(path)+'</loc>')));
  const urls=new Set();
  for(const [path,hash] of delta){
    const url=urlFor(path);
    const html=await fresh(url,s=>createHash('sha256').update(s).digest('hex')===hash);
    if(!html.includes('<link rel="canonical" href="'+url+'">') ||
       /<meta\b[^>]*(noindex|content=["']none["'])/i.test(html))throw Error('Pagina diversa o non indicizzabile');
    urls.add(url);
  }
  const response=await request('https://api.indexnow.org/indexnow',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host,key,keyLocation,urlList:[...urls]})
  });
  if(![200,202].includes(response.status))throw Error('IndexNow HTTP '+response.status);
  console.log('IndexNow HTTP',response.status,'URL',urls.size);
  return urls.size;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await notify();
