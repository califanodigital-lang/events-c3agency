// Run from the repository root after node scripts/build-seo.mjs.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin='https://events.c3agency.it';
const xml=await readFile('_site/sitemap.xml','utf8');
const pages=new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
const legal=['/privacy.html','/cookie-policy.html'];
let count=0,cards=0;
for(const url of pages){
  const {pathname}=new URL(url);
  if(!/^\/(creator|panel)\/[a-z0-9-]+\/$/.test(pathname))continue;
  cards++;
  const html=await readFile('_site'+pathname+'index.html','utf8');
  assert.ok(html.includes('<link rel="canonical" href="'+url+'">'),url);
  const links=[...html.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["']/gi)].map(m=>m[1]);
  for(const path of legal)assert.ok(links.includes(path),url+' → '+path);
  for(const path of links){
    if(!/^\/?(?:(?:creator|panel)\/|(?:privacy|cookie-policy)\.html)/.test(path))continue;
    assert.ok(path.startsWith('/'),url+' → '+path);
    assert.ok(legal.includes(path)||pages.has(origin+path),url+' → '+path);
    count++;
  }
}
assert.ok(cards>0);
console.log(cards,'schede verificate,',count,'link interni dalla radice');
