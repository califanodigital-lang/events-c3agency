(()=>{const id=new URLSearchParams(location.search).get('id');if(id&&!document.body.dataset.panelSlug&&(window.C3_SEO_ROUTES?.panel||[]).includes(id))location.replace(new URL(window.C3_SEO.panelUrl(id),document.baseURI).href)})();
(async()=>{
// A valid empty response is authoritative. On failure keep the generated page.
const keepPublishedPanel = () => document.body.dataset.panelSlug &&
  !new URLSearchParams(location.search).has('id') &&
  document.querySelector('#panel-detail h1');
try{
  const base='https://nmgqdqowtblfrdjmmziu.supabase.co/rest/v1',key='sb_publishable_xrn0-qUphljq3nlPGsq6pA_ssqphmYk',headers={apikey:key,Authorization:`Bearer ${key}`};
  const [creatorResponse,panelResponse]=await Promise.all([fetch(`${base}/creators?select=slug,sort_order,data&order=sort_order`,{headers}),fetch(`${base}/shared_panels?select=slug,sort_order,data&order=sort_order`,{headers})]);
  if ((!panelResponse.ok || !creatorResponse.ok) && keepPublishedPanel()) return;
  if(creatorResponse.ok){const rows=await creatorResponse.json();if(rows.length)window.C3_CREATORS=rows.reduce((map,row)=>(map[row.slug]={...row.data,slug:row.slug},map),{})}
  if(panelResponse.ok){const rows=await panelResponse.json();if(!Array.isArray(rows) && keepPublishedPanel()) return; if(Array.isArray(rows))window.C3_PANELS=rows.map(row=>({...row.data,slug:row.slug}))}
}catch(error){if(keepPublishedPanel()) return; console.warn('Scheda online non disponibile; uso i dati inclusi nel sito.',error)}
const root=document.querySelector('#panel-detail'),slug=new URLSearchParams(location.search).get('id')||document.body.dataset.panelSlug,panel=window.C3_PANELS.find(item=>item.slug===slug);
const esc=value=>String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
if(!panel){root.innerHTML='<div class="empty-panel"><h1>Panel non trovato</h1><p>Questa proposta non è disponibile.</p><a class="button" href="/#panel-condivisi">Torna ai panel</a></div>'}else{
  document.title=`${panel.title}: panel per fiere ed eventi | C3 Agency`;
  const canonicalUrl=new URL(window.C3_SEO.panelUrl(panel.slug),'https://events.c3agency.it/').href;
  const description=window.C3_SEO.metaDescription?.(panel.title,panel.description)||document.querySelector('meta[name="description"]')?.content||panel.title;
  let descriptionMeta=document.querySelector('meta[name="description"]');if(!descriptionMeta){descriptionMeta=document.createElement('meta');descriptionMeta.name='description';document.head.append(descriptionMeta)}descriptionMeta.content=description;
  let robotsMeta=document.querySelector('meta[name="robots"]');if(!robotsMeta){robotsMeta=document.createElement('meta');robotsMeta.name='robots';document.head.append(robotsMeta)}robotsMeta.content='index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';
  let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}canonical.href=canonicalUrl;
  const addMeta=(property,content)=>{let node=document.querySelector(`meta[property="${property}"]`);if(!node){node=document.createElement('meta');node.setAttribute('property',property);document.head.append(node)}node.content=content};addMeta('og:type','article');addMeta('og:site_name','C3 Agency Events');addMeta('og:title',`${panel.title}: panel per fiere ed eventi | C3 Agency`);addMeta('og:description',description);addMeta('og:url',canonicalUrl);
  const twitterDescription=document.querySelector('meta[name="twitter:description"]');if(twitterDescription)twitterDescription.content=description;
  const image=window.C3_SEO.publicImage(panel.image,'panel',panel.slug);addMeta('og:image',image);let twitterImage=document.querySelector('meta[name="twitter:image"]');if(!twitterImage){twitterImage=document.createElement('meta');twitterImage.name='twitter:image';document.head.append(twitterImage)}twitterImage.content=image;
  const structured=document.getElementById('seo-entity')||document.createElement('script');structured.id='seo-entity';structured.type='application/ld+json';structured.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Service',name:panel.title,description:panel.description,url:canonicalUrl,provider:{'@type':'Organization',name:'C3 Agency SRL',url:'https://events.c3agency.it/'}});document.head.append(structured);
  const people=(panel.participants||[]).map(id=>window.C3_CREATORS[id]).filter(Boolean);
  root.innerHTML=`<section class="panel-detail"><div class="panel-detail-inner"><div class="panel-copy"><p class="eyebrow">${esc(panel.eyebrow||'Panel condiviso')}</p><h1>${esc(panel.title)}</h1><p>${esc(panel.description)}</p><div class="panel-facts"><div><b>Durata</b><span>${esc(panel.duration)}</span></div><div><b>Target</b><span>${esc(panel.target)}</span></div><div><b>Ideale per</b><span>${esc(panel.ideal)}</span></div></div></div><div class="panel-people">${panel.image?`<img class="panel-cover" src="${esc(panel.image)}" alt="${esc(panel.title)}">`:`<div class="panel-portraits" data-count="${people.length}">${people.map(person=>`<div class="panel-person"><img src="${esc(person.image)}" alt="${esc(person.name)}"><a href="/${esc(window.C3_SEO.creatorUrl(person.slug))}">${esc(person.name)}</a></div>`).join('')}</div>`}</div></div></section>`;
}
})();
