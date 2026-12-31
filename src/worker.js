// Soy Dueño. Catálogo y solicitudes en Supabase; tasa de referencia de Panora Exchange.
// La clave es la publicable: solo permite leer lo publicado y enviar una solicitud.
import PROV from './provincias.js';
import {GUIAS,REVISADO} from './guias.js';
const BASE='https://iupuqxexefuypcypdpil.supabase.co/rest/v1',CLAVE='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
const TASA='https://app.panorard.com/api/public/reference-rates';
const SEG={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'};
const SUPA='https://iupuqxexefuypcypdpil.supabase.co';
// Socios con pantallas de publicidad: quien llega por su pantalla ve el WhatsApp del socio (?socio=clave).
const SOCIOS={ariel:{n:'Ariel Pérez',wa:'12036481821'},arnaldo:{n:'Arnaldo Luciano',wa:'14759885714'}};
const CSP=`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' ${SUPA} data: blob:; media-src 'self' ${SUPA} blob:; connect-src 'self' ${SUPA} ${SUPA.replace('https','wss')} https://tiles.openfreemap.org https://photon.komoot.io; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
// Visitas que no son personas: centros de datos (programas automáticos y pruebas). La IP del visitante viaja solo como huella cifrada.
const ASN_DC=new Set([16509,14618,8987,396982,19527,8075,8068,14061,16276,24940,63949,31898,45102,132203,20473]);
const noPersona=req=>/bot|crawl|spider|preview|headless|lighthouse/i.test(req.headers.get('User-Agent')||'')||ASN_DC.has(+req.cf?.asn);
const ipV=req=>req.headers.get('CF-Connecting-IP')||'';
const ok=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const json=(o,s=200,c='no-store')=>new Response(JSON.stringify(o),{status:s,headers:{...SEG,'Content-Type':'application/json; charset=utf-8','Cache-Control':c}});
const sb=(ruta,o={})=>fetch(BASE+ruta,{...o,headers:{apikey:CLAVE,'Content-Type':'application/json',...o.headers},signal:AbortSignal.timeout(6000)});
// Para la lista solo viaja lo necesario; el detalle de cada propiedad se pide al abrirla. Así aguanta miles.
const CAMPOS='id,title,type,zone,prov,city,sector,price,beds,baths,park,m2,status,estado,star,foto,nf,fotos,videos,lat,lng,ben,at,baj,pop,neg,pso,exc,cats,amen,unidades,exp,plan,prd';
// Propiedades en pesos: su equivalente en dólares sale de la tasa de referencia del día (para ordenar, filtrar y comparar).
let FXv=0,FXt=0;
async function fxVenta(){if(Date.now()-FXt<600000)return FXv;try{const r=await fetch(TASA,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(4000)}),d=r.ok?await r.json():{};const v=+d.sell;if(d.base==='USD'&&d.quote==='DOP'&&v>40&&v<100){FXv=v;FXt=Date.now()}}catch{}return FXv}
const enUsd=async L=>{if(!L.some(p=>+p.prd))return L;const v=await fxVenta();if(v)for(const p of L)if(+p.prd)p.price=Math.round(p.prd/v*100)/100;return L};
async function catalogo(campos=CAMPOS){
  const L=[];for(let i=0;i<10000;i+=1000){const r=await sb(`/catalogo?select=${campos}&order=star.desc,at.desc,id.asc&limit=1000&offset=${i}`);if(!r.ok)throw 0;const a=await r.json();L.push(...a);if(a.length<1000)break}
  return campos.includes('prd')?enUsd(L):L;
}
const una=async id=>{if(!/^[a-z0-9-]{3,90}$/.test(id))return null;const r=await sb('/catalogo?select=*&id=eq.'+id);if(!r.ok)throw 0;const [p]=await r.json();if(!p)return null;await enUsd([p]);return{...p,plan:p.plan||undefined}};
async function datos(req,env){
  try{
    const [a,L,R]=await Promise.all([sb('/ajustes?select=whatsapp,correo,tasa_tipo,resena_url&id=eq.1'),catalogo(),sb('/resenas_publicas?select=nombre,texto,estrellas,fecha&limit=30').then(r=>r.ok?r.json():[]).catch(()=>[])]);
    if(!a.ok)throw 0;
    const [aj]=await a.json(),det=L.length===1?await una(L[0].id):undefined;
    const o={socios:SOCIOS,whatsapp:aj?.whatsapp||'',correo:aj?.correo||'',muestra:false,tasaTipo:aj?.tasa_tipo||'venta',resenaUrl:aj?.resena_url||'',resenas:R,propiedades:L,det};
    return new Response('window.SITIO='+JSON.stringify(o).replace(/</g,'\\u003c')+';\n',{headers:{...SEG,'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=30'}});
  }catch{return env.ASSETS.fetch(req)}
}
async function propiedad(url){
  try{const p=await una(url.searchParams.get('id')||'');return p?json(p,200,'public, max-age=30'):json({error:'Esta propiedad ya no está disponible.'},404)}catch{return json({error:'No se pudo abrir la propiedad.'},502)}
}
// Cada propiedad y cada provincia tienen su propia dirección, con su título y su foto al compartirse.
// Páginas por sector y por tipo de zona, para que Google encuentre cada búsqueda («apartamentos en venta en La Esmeralda»).
const slugS=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim().replace(/[^a-z0-9]+/g,'-');
const ZON={'obras-nuevas':['obra','Obras nuevas de constructoras verificadas','Proyectos en planos y en construcción en República Dominicana, solo de constructoras verificadas por Soy Dueño.'],'zonas-exclusivas':['exc','Propiedades en zonas exclusivas','Apartamentos, casas y villas en venta en las zonas más exclusivas de República Dominicana.'],'cerca-de-la-playa':['playa','Propiedades cerca de la playa','Apartamentos, villas y solares en venta cerca de la playa en República Dominicana.'],'zonas-en-crecimiento':['crecimiento','Propiedades en zonas en crecimiento','Propiedades en venta en las zonas de mayor crecimiento de República Dominicana, ideales para invertir.'],'clima-de-montana':['montana','Propiedades con clima de montaña','Casas, villas y solares en venta en zonas de montaña de República Dominicana.'],'renta-turistica':['renta','Propiedades para renta turística','Apartamentos en venta ideales para renta corta y Airbnb en República Dominicana.']};
const TIPOLD={Apartamento:'Apartment',Penthouse:'Apartment',Casa:'SingleFamilyResidence',Villa:'SingleFamilyResidence'};
const ld=o=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...o}).replace(/</g,'\\u003c')}</script>`;
const migas=(o,L)=>({'@type':'BreadcrumbList',itemListElement:[['Inicio',o+'/'],...L].map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,...(u?{item:u}:{})}))});
const lista_=(o,L)=>({'@type':'ItemList',numberOfItems:L.length,itemListElement:L.slice(0,30).map((p,i)=>({'@type':'ListItem',position:i+1,url:o+'/propiedad/'+p.id,name:p.title}))});
const u_=(o,url)=>o+(url.pathname.replace(/\/$/,'')||'/');
// Guías: se arman en el servidor para que Google lea el texto completo sin esperar el JavaScript.
const FEC=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-DO',{month:'long',year:'numeric',timeZone:'UTC'});
const guiaH=(g,o)=>{const e=t=>he(t).replace(/ %/g,'\u00a0%'),sec=g.secciones.map(x=>`<details class="gsd"><summary><h2>${e(x.h)}</h2></summary><div class="gsb">${x.tabla?`<div class="gtb"><table><thead><tr>${x.tabla.cab.map(c=>`<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${x.tabla.filas.map(f=>`<tr>${f.map((c,i)=>`<td${i===2?' class="num"':''}>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}${(x.p||[]).map(p=>`<p>${e(p)}</p>`).join('')}${x.l?`<ul>${x.l.map(i=>`<li>${e(i)}</li>`).join('')}</ul>`:''}</div></details>`).join(''),R=g.rel.map(k=>GUIAS.find(x=>x.slug===k)).filter(Boolean);
 return`<article class="gui"><nav class="bcr" aria-label="Ruta"><a href="/guias">Guías para comprar</a></nav><h1>${e(g.corto)}</h1><small class="gfe">Revisada en ${FEC(REVISADO)}</small><aside class="gkp"><b>Lo esencial</b><ul>${g.claves.map(c=>`<li>${e(c)}</li>`).join('')}</ul></aside><div class="gss">${sec}</div><div class="gct"><a class="b p" href="/">Ver propiedades en venta</a></div><details class="gfu"><summary>Fuentes y aviso</summary><ol>${g.fuentes.map(([t,u])=>`<li><a href="${e(u)}" target="_blank" rel="noopener">${e(t)}</a></li>`).join('')}</ol><p>Esta guía es informativa y no sustituye la asesoría de un abogado. Las cifras cambian cada año.</p></details>${R.length?`<section class="grl"><h2>Siga leyendo</h2>${R.map(x=>`<a href="/guias/${x.slug}"><b>${e(x.corto)}</b></a>`).join('')}</section>`:''}</article>`};
const guiasH=()=>`<article class="gui"><h1>Guías para comprar en República Dominicana</h1><div class="grl gli">${GUIAS.map(x=>`<a href="/guias/${x.slug}"><b>${he(x.corto)}</b></a>`).join('')}</div></article>`;
const he=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function pagina(req,env,url){
  const [,k,id,sec]=url.pathname.split('/');let ti='',de='',fo='',pre='',st=200,js='';const o=url.origin,EMP={'@type':'RealEstateAgent','@id':o+'/#empresa',name:'Soy Dueño',url:o+'/',logo:o+'/icono.png',image:o+'/portada.png',slogan:'Propiedades para vivir e invertir',areaServed:{'@type':'Country',name:'República Dominicana'},address:{'@type':'PostalAddress',addressLocality:'Santiago de los Caballeros',addressRegion:'Santiago',addressCountry:'DO'}};
  if(!k){const C=await catalogo('id,foto,price,star,type,nf').catch(()=>[]);fo=ogL({t:'Propiedades para vivir e invertir',c:C.length+' propiedades en venta',s:'Precio real, cuota mensual y acompañamiento hasta el cierre.'},C);js=ld({'@graph':[EMP,{'@type':'WebSite','@id':o+'/#sitio',url:o+'/',name:'Soy Dueño',inLanguage:'es-DO',publisher:{'@id':o+'/#empresa'}}]})}
  else if(k==='propiedades'){if(!PROV[id])return Response.redirect(o+'/',302);const C=await catalogo().catch(()=>[]),pv=PROV[id];let L=C.filter(x=>x.prov===pv);
    if(sec){const S=L.filter(x=>slugS(x.sector)===sec);if(!S.length)return Response.redirect(o+'/propiedades/'+id,302);const sn=S[0].sector,T=[...new Set(S.map(x=>x.type))];L=S;ti=`Propiedades en venta en ${sn}, ${pv}`;de=`${L.length} ${L.length===1?'propiedad':'propiedades'} en venta en ${sn}, ${pv}: ${T.join(', ').toLowerCase()}. Precios, fotos y cuota mensual.`;js=ld({'@graph':[migas(o,[[pv,o+'/propiedades/'+id],[sn]]),lista_(o,L)]});fo=ogL({t:`Propiedades en venta en ${sn}`,c:`${pv} · ${L.length} ${L.length===1?'propiedad':'propiedades'}`,s:'Fotos, precio y cuota mensual de cada una.'},L)}
    else{ti=`Propiedades en venta en ${pv}`;de=`Apartamentos, casas, villas y solares en venta en ${pv}, República Dominicana. Vea las fotos, calcule su cuota y coordine su visita.`;js=ld({'@graph':[migas(o,[[pv]]),lista_(o,L)]});fo=ogL({t:`Propiedades en venta en ${pv}`,c:`${L.length} ${L.length===1?'propiedad':'propiedades'}`,s:'Fotos, precio y cuota mensual de cada una.'},L)}}
  else if(k==='guias'){const g=id?GUIAS.find(x=>x.slug===id):null;if(id&&!g)return Response.redirect(o+'/guias',302);if(g){ti=g.titulo;de=g.desc;pre=guiaH(g,o);js=ld({'@graph':[{'@type':'Article',headline:g.titulo,description:g.desc,inLanguage:'es-DO',dateModified:REVISADO,datePublished:REVISADO,author:{'@id':o+'/#empresa'},publisher:{'@id':o+'/#empresa'},mainEntityOfPage:o+'/guias/'+g.slug,citation:g.fuentes.map(f=>f[1])},migas(o,[['Guías para comprar',o+'/guias'],[g.corto]]),EMP]})}else{ti='Guías para comprar en República Dominicana';de='Impuestos, préstamo hipotecario desde el exterior, fideicomiso y vivienda de bajo costo: guías con fuentes oficiales para comprar su propiedad.';pre=guiasH();js=ld({'@graph':[migas(o,[['Guías para comprar']]),{'@type':'ItemList',itemListElement:GUIAS.map((x,i)=>({'@type':'ListItem',position:i+1,url:o+'/guias/'+x.slug,name:x.titulo}))}]})}}
  else if(k==='zonas'){const z=ZON[id];if(!z)return Response.redirect(o+'/',302);const C=await catalogo().catch(()=>[]),L=C.filter(x=>z[0]==='obra'?['En planos','En construcción'].includes(x.estado)&&!!(x.exp?.tit&&x.exp?.per&&x.exp?.fid):z[0]==='exc'?x.exc:(x.cats||[]).includes(z[0]));ti=z[1];de=z[2]+' Precios, fotos y cuota mensual.';fo=ogL({t:z[1],c:`${L.length} ${L.length===1?'propiedad':'propiedades'}`,s:'Fotos, precio y cuota mensual de cada una.'},L);js=ld({'@graph':[migas(o,[[z[1]]]),lista_(o,L)]})}
  else if(k==='seleccion'){const ids=[...new Set((id||'').split('~').filter(Boolean))].slice(0,10),C=await catalogo().catch(()=>[]),L=ids.map(x=>C.find(y=>y.id===x)).filter(Boolean);if(!L.length)return Response.redirect(url.origin+'/',302);ti=`${L.length} ${L.length===1?'propiedad seleccionada':'propiedades seleccionadas'} para usted`;de=L.map(x=>x.title).join(', ')+'.';fo=ogL({t:ti,c:'Selección para usted',s:L.map(x=>x.title).join(' · ')},L);}
  else if(k==='comparar'){const ids=[...new Set((id||'').split('~').filter(Boolean))].slice(0,3),C=await catalogo().catch(()=>[]),L=ids.map(x=>C.find(y=>y.id===x)).filter(Boolean);if(L.length<2)return Response.redirect(url.origin+'/',302);ti=`Comparar ${L.length} propiedades`;de=L.map(x=>x.title).join(' vs. ')+'.';fo=ogL({t:ti,c:'Comparación',s:L.map(x=>x.title).join(' vs. ')},L);}
  else{const p=await una(id||'').catch(()=>null);if(!p)st=404;else{const m=+p.prd?', RD$'+Math.round(p.prd).toLocaleString('en-US'):+p.price?', US$'+Math.round(p.price).toLocaleString('en-US'):'';ti=`${p.title}, ${p.zone}${m}`;de=[`${p.type} en venta en ${p.zone}`,+p.beds&&`${p.beds} hab.`,+p.baths&&`${String(+p.baths).replace(/\.5$/,'½')} baños`,+p.m2&&`${Number(p.m2).toLocaleString('en-US')} m²`,p.videos?.length&&'con video'].filter(Boolean).join(', ')+'.';fo='/og/'+p.id+'.jpg?v='+verOg(p);{const pu=Object.keys(PROV).find(x=>PROV[x]===p.prov),F=(p.fotos||[]).slice(0,8).map(f=>new URL(f,o).href),cosa={'@type':TIPOLD[p.type]||(/^(solar|terreno|finca)/i.test(p.type||'')?'Place':'Accommodation'),name:p.title,...(+p.beds?{numberOfRooms:+p.beds,numberOfBedrooms:+p.beds}:{}),...(+p.baths?{numberOfBathroomsTotal:Math.ceil(+p.baths)}:{}),...(+p.m2?{floorSize:{'@type':'QuantitativeValue',value:+p.m2,unitCode:'MTK'}}:{}),...(p.amen?.length?{amenityFeature:p.amen.map(a=>({'@type':'LocationFeatureSpecification',name:a,value:true}))}:{}),address:{'@type':'PostalAddress',addressLocality:p.sector||p.city||p.zone,addressRegion:p.prov,addressCountry:'DO'}};
    js=ld({'@graph':[{'@type':'RealEstateListing',name:p.title,url:u_(o,url),description:p.desc||de,image:F,...(p.at?{datePosted:String(p.at).slice(0,10)}:{}),about:cosa,...(+p.price||+p.prd?{offers:{'@type':'Offer',price:Math.round(+p.prd||+p.price),priceCurrency:+p.prd?'DOP':'USD',availability:p.status==='Reservada'?'https://schema.org/LimitedAvailability':'https://schema.org/InStock',seller:{'@id':o+'/#empresa'}}}:{})},...(p.videos||[]).map((v,k)=>({'@type':'VideoObject',name:p.title+(p.videos.length>1?' · Video '+(k+1):''),description:`Video de ${p.title}: ${p.type} en venta en ${p.zone}, República Dominicana.`,thumbnailUrl:new URL(v.replace(/\.(mp4|mov|webm)$/i,'-p.jpg'),o).href,contentUrl:new URL(v,o).href,uploadDate:(p.at?String(p.at).slice(0,10):new Date().toISOString().slice(0,10))+'T12:00:00-04:00'})),migas(o,[...(pu?[[p.prov,o+'/propiedades/'+pu]]:[]),...(pu&&p.sector?[[p.sector,o+'/propiedades/'+pu+'/'+slugS(p.sector)]]:[]),[p.title]]),EMP]})}pre=`<script>window.DET=${JSON.stringify(p).replace(/</g,'\\u003c')}</script>`}}
  if(k==='guias'){const g=id?GUIAS.find(x=>x.slug===id):null,C=await catalogo('id,foto,price,star,type,nf').catch(()=>[]);fo=ogL({t:g?g.corto:'Guías para comprar',c:'Guía para comprar',s:g?g.desc:'Impuestos, préstamo y fideicomiso, con fuentes oficiales.',p:''},C)}
  let h=await(await env.ASSETS.fetch(new Request(url.origin+'/'))).text();const u=u_(url.origin,url),og=(n,v)=>{h=h.replace(new RegExp(`(<meta property="og:${n}" content=")[^"]*`),(_,a)=>a+he(v))};
  if(ti){h=h.replace(/<title>[^<]*/,()=>`<title>${he(ti)} | Soy Dueño`).replace(/(<meta name="description" content=")[^"]*/,(_,a)=>a+he(de));og('title',ti);og('description',de);og('url',u)}if(fo)og('image',new URL(fo,url.origin).href);if(fo.startsWith('/og/'))h=h.replace('</head>',()=>'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta name="twitter:card" content="summary_large_image"></head>');
  h=h.replace('</head>',()=>`<link rel="canonical" href="${he(u)}">${js}${k==='seleccion'||k==='comparar'?'<meta name="robots" content="noindex">':''}</head>`).replace('<script src="/datos.js">',()=>(k==='guias'?'':pre)+'<script src="/datos.js">');if(k==='guias')h=h.replace('<div class="w" id="v"></div>',()=>`<div class="w" id="v">${pre}</div>`);
  return new Response(h,{status:st,headers:{...SEG,'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=0, must-revalidate'}});
}
// Tarjeta premium para compartir (1200 × 630). La dibuja la función «tarjeta» y queda en la caché de Cloudflare por versión.
async function og(req,url,ctx){if(url.pathname==='/og/lista.jpg'){const c=caches.default,k=new Request(url.origin+url.pathname+url.search);let r=await c.match(k);if(r)return r;const q=new URLSearchParams(url.search);q.delete('v');q.set('lista','1');const f=await fetch(BASE.replace('/rest/v1','')+'/functions/v1/tarjeta?'+q.toString(),{headers:{apikey:CLAVE,Authorization:'Bearer '+CLAVE},signal:AbortSignal.timeout(20000)}).catch(()=>null);if(!f||!f.ok)return Response.redirect(url.origin+'/portada.png',302);r=new Response(f.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=604800, immutable'}});ctx?.waitUntil?.(c.put(k,r.clone()));return r}
  const id=(url.pathname.match(/^\/og\/([a-z0-9-]{3,90})\.jpg$/)||[])[1];if(!id)return new Response('',{status:404});
  const c=caches.default,k=new Request(url.origin+url.pathname+'?v='+(url.searchParams.get('v')||'0'));let r=await c.match(k);if(r)return r;
  const f=await fetch(BASE.replace('/rest/v1','')+'/functions/v1/tarjeta?id='+id,{headers:{apikey:CLAVE,Authorization:'Bearer '+CLAVE},signal:AbortSignal.timeout(15000)}).catch(()=>null);
  if(!f||!f.ok){const p=await catalogo('id,foto').then(L=>L.find(x=>x.id===id)).catch(()=>null);return Response.redirect(new URL(p?.foto||'/portada.png',url.origin).href,302)}
  r=new Response(f.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=604800, immutable'}});ctx?.waitUntil?.(c.put(k,r.clone()));return r}
// Tarjeta de lista para portada, provincias, sectores, zonas, selecciones, comparaciones y guías.
const ogL=(d,L)=>{const sol=x=>/^(solar|terreno|finca)/i.test(x.type||'')?1:0,F=[...(L||[])].filter(x=>x.foto).sort((a,b)=>(+!!b.star-+!!a.star)||(sol(a)-sol(b))||((+b.nf||0)-(+a.nf||0))).map(x=>x.foto).filter((f,i,A)=>A.findIndex(g=>g.replace(/[^/]+$/,'')===f.replace(/[^/]+$/,''))===i||/supabase/.test(f)).slice(0,3),P=(L||[]).map(x=>+x.price).filter(v=>v>0),q=new URLSearchParams({t:d.t||'',c:d.c||'',s:d.s||'',p:d.p??(P.length?'Desde US$'+Math.round(Math.min(...P)).toLocaleString('en-US'):''),f:F.join(',')});let h=7;for(const ch of q.toString())h=(h*31+ch.charCodeAt(0))>>>0;q.set('v',h.toString(36));return'/og/lista.jpg?'+q.toString()};
const verOg=p=>{let h=7;for(const c of [p.prd||p.price,p.foto,p.title,p.m2,p.beds,p.baths,p.status,p.neg,p.sector,(p.unidades||[]).length].join('|'))h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36)};
async function mapa(url){
  let L=[];try{L=await catalogo('id,prov,sector,at,foto,exc,cats,title,type,zone,videos')}catch{}const o=url.origin,pk=p=>Object.keys(PROV).find(x=>PROV[x]===p),hoy=new Date().toISOString().slice(0,10),fe=a=>a?String(a).slice(0,10):hoy;
  const U=[{u:'/',f:hoy}],ps=[...new Set(L.map(x=>x.prov))].filter(pk);
  for(const p of ps){U.push({u:'/propiedades/'+pk(p),f:hoy});for(const s of [...new Set(L.filter(x=>x.prov===p&&x.sector).map(x=>slugS(x.sector)))])U.push({u:'/propiedades/'+pk(p)+'/'+s,f:hoy})}
  for(const[z,[k]]of Object.entries(ZON))if(L.some(x=>k==='exc'?x.exc:(x.cats||[]).includes(k)))U.push({u:'/zonas/'+z,f:hoy});
  U.push({u:'/feria/',f:hoy});U.push({u:'/guias',f:REVISADO});for(const g of GUIAS)U.push({u:'/guias/'+g.slug,f:REVISADO});
  for(const x of L)U.push({u:'/propiedad/'+x.id,f:fe(x.at),i:x.foto?new URL(x.foto,o).href:'',v:(x.videos||[]).map((v,k)=>({c:new URL(v,o).href,t:new URL(v.replace(/\.(mp4|mov|webm)$/i,'-p.jpg'),o).href,ti:x.title+((x.videos.length>1)?' · Video '+(k+1):'')+' | Soy Dueño',d:`Video de ${x.title}: ${x.type||'Propiedad'} en venta en ${x.zone||x.prov}, República Dominicana.`,f:fe(x.at)}))});
  const xe=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${U.map(x=>`<url><loc>${xe(o+x.u)}</loc><lastmod>${x.f}</lastmod>${x.i?`<image:image><image:loc>${xe(x.i)}</image:loc></image:image>`:''}${(x.v||[]).map(v=>`<video:video><video:thumbnail_loc>${xe(v.t)}</video:thumbnail_loc><video:title>${xe(v.ti)}</video:title><video:description>${xe(v.d)}</video:description><video:content_loc>${xe(v.c)}</video:content_loc><video:publication_date>${v.f}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>`).join('')}</url>`).join('')}</urlset>`,{headers:{...SEG,'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=600'}});
}

async function solicitud(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  const t=await req.text();if(t.length>4000)return json({error:'Solicitud demasiado larga.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Solicitud no válida.'},400)}
  try{
    const r=await sb('/rpc/enviar_solicitud',{method:'POST',body:JSON.stringify({p_clase:d.clase,p_nombre:d.nombre,p_telefono:d.telefono,p_detalle:d.detalle||{},p_autoriza:d.autoriza===true})});
    if(r.ok){const a=d.alerta;if(a&&typeof a==='object'&&!a.propiedad&&a.busqueda&&typeof a.busqueda==='object'){await sb('/rpc/guardar_busqueda',{method:'POST',body:JSON.stringify({p_nombre:d.nombre,p_telefono:d.telefono,p_busqueda:a.busqueda,p_cuota:+a.cuota>0?+a.cuota:null,p_inicial:+a.inicial||20,p_inicial_monto:+a.inicial_monto||0,p_plazo:+a.plazo||20,p_moneda:a.moneda==='RD'?'RD':'USD',p_autoriza:d.autoriza===true})}).catch(()=>null)}else if(a&&typeof a==='object'&&+a.cuota>0){await sb('/rpc/guardar_cuota',{method:'POST',body:JSON.stringify({p_nombre:d.nombre,p_telefono:d.telefono,p_cuota:+a.cuota,p_inicial:+a.inicial||20,p_inicial_monto:+a.inicial_monto||0,p_plazo:+a.plazo||20,p_moneda:a.moneda==='RD'?'RD':'USD',p_propiedad:String(a.propiedad||''),p_autoriza:d.autoriza===true})}).catch(()=>null)}return json({ok:true})}
    const e=await r.json().catch(()=>({}));return json({error:e.code==='P0001'?e.message:'No se pudo guardar la solicitud.'},e.code==='P0001'?400:502);
  }catch{return json({error:'No se pudo guardar la solicitud.'},502)}
}
// Señal anónima de interés. No guarda nombre, teléfono ni dirección IP.
async function interes(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  if(noPersona(req))return json({ok:true});
  const t=await req.text();if(t.length>400)return json({error:'Señal no válida.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Señal no válida.'},400)}
  try{const r=await sb('/rpc/registrar_interes',{method:'POST',body:JSON.stringify({p_sesion:d.sesion,p_clase:d.clase,p_propiedad:String(d.propiedad||''),p_origen:String(d.origen||''),p_ciudad:String(req.cf?.city||''),p_region:String(req.cf?.region||''),p_pais:String(req.cf?.country||''),p_ip:ipV(req)})});return json({ok:r.ok},r.ok?200:400)}catch{return json({ok:false},502)}
}
// Eventos de analítica (anónimos). No guarda nombre, teléfono ni dirección IP.
async function evento(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  if(noPersona(req))return json({ok:true});
  const t=await req.text();if(t.length>800)return json({error:'Evento no válido.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Evento no válido.'},400)}
  try{const r=await sb('/rpc/registrar_evento',{method:'POST',body:JSON.stringify({p_sesion:d.sesion,p_evento:d.evento,p_propiedad:String(d.propiedad||''),p_datos:d.datos&&typeof d.datos==='object'?d.datos:{},p_origen:String(d.origen||''),p_ip:ipV(req)})});return json({ok:r.ok},r.ok?200:400)}catch{return json({ok:false},502)}
}
// El equipo marca su conexión al entrar al panel; desde esa conexión no se cuentan visitas por 30 días.
async function marcaEquipo(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  const a=req.headers.get('Authorization')||'';if(!/^Bearer [\w.-]{20,}$/.test(a))return json({error:'Sin sesión.'},401);
  try{const r=await sb('/rpc/marcar_equipo',{method:'POST',headers:{Authorization:a},body:JSON.stringify({p_ip:ipV(req)})});return json({ok:r.ok},r.ok?200:403)}catch{return json({ok:false},502)}
}
// Abre un enlace corto de Google Maps (maps.app.goo.gl) para leer la ubicación. Solo sigue enlaces de Google Maps.
async function enlaceMapa(url){
  const G=/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)(\/|\?|$)/i;
  let u=(url.searchParams.get('u')||'').trim();if(!G.test(u)||u.length>600)return json({error:'Enlace no válido.'},400);
  const C=/!3d-?\d|@-?\d+\.\d+,-?\d|[?&](q|query|ll|center)=-?\d+\.\d+/;let bueno=C.test(u)?u:'',ult=u;
  try{for(let i=0;i<6&&!bueno;i++){const r=await fetch(ult,{redirect:'manual',headers:{'User-Agent':'Mozilla/5.0 (Soy Dueño)'},signal:AbortSignal.timeout(5000)}),l=r.headers.get('location');if(!l||r.status<300||r.status>399)break;ult=new URL(l,ult).href;
      const c=ult.match(/[?&]continue=([^&]+)/);const v=c?decodeURIComponent(c[1]):ult;if(G.test(v)&&C.test(v))bueno=v;else if(!G.test(ult)&&!/^https:\/\/consent\.google\./.test(ult))break}
    return json({url:bueno},200,'public, max-age=3600')}catch{return json({error:'No se pudo abrir el enlace.'},502)}
}
async function tasa(req){
  if(req.method!=='GET')return json({error:'Método no permitido.'},405);
  try{
    const r=await fetch(TASA,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000)}),d=r.ok?await r.json():{};
    if(d.base!=='USD'||d.quote!=='DOP'||!['current','stale'].includes(d.status)||!ok(d.buy)||!ok(d.sell)||!Number.isFinite(Date.parse(d.updatedAt)))return json({error:'Tasa no disponible.'},503);
    return json({compra:d.buy,venta:d.sell,fecha:d.updatedAt},200,'public, max-age=60');
  }catch{return json({error:'Tasa no disponible.'},503)}
}
// Segunda ruta para leer la página pública de una cooperativa cuando el servidor de datos no la alcanza. Solo direcciones fijas.
const COOPU={coopnama:'https://coopnama.coop/productos-y-servicios/',mamoncito:'https://mamoncito.com.do/personal/tasas',coopmedica:'https://coopmedica.com/Servicios/Calculadoras'};
async function coop(url){const u=COOPU[url.searchParams.get('id')];if(!u)return json({error:'No disponible.'},404);try{const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Soy Dueño)',Accept:'text/html'},signal:AbortSignal.timeout(20000),cf:{cacheTtl:3600}});if(!r.ok)return json({error:'HTTP '+r.status},502);return new Response(await r.text(),{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'}})}catch{return json({error:'No responde.'},502)}}
// Centro aproximado de un sector de RD (OpenStreetMap), para el mapa. Solo devuelve coordenadas redondeadas.
async function geo(url){const q=(url.searchParams.get('q')||'').slice(0,120);if(q.length<3)return json({error:'Falta el sector.'},400);const H={'User-Agent':'SoyDueno/1.0 (soydueno.com)','Accept-Language':'es'},r3=x=>Math.round(+x*1000)/1000;
 try{const r=await fetch('https://nominatim.openstreetmap.org/search?'+new URLSearchParams({q,format:'json',limit:'1',countrycodes:'do'}),{headers:H,signal:AbortSignal.timeout(12000),cf:{cacheTtl:2592000}});const j=r.ok?await r.json():[];if(j[0])return json({lat:r3(j[0].lat),lng:r3(j[0].lon),fuente:'nominatim'},200,'public, max-age=86400')}catch{}
 try{const r=await fetch('https://photon.komoot.io/api/?'+new URLSearchParams({q,limit:'5'}),{headers:H,signal:AbortSignal.timeout(12000),cf:{cacheTtl:2592000}});const j=r.ok?await r.json():{};const f=(j.features||[]).find(x=>x.properties?.countrycode==='DO');if(f)return json({lat:r3(f.geometry.coordinates[1]),lng:r3(f.geometry.coordinates[0]),fuente:'photon'},200,'public, max-age=86400')}catch{}
 return json({error:'No encontrado.'},404)}
// Asistente automático de Soy Dueño: contesta solo con los datos reales del sitio (propiedades, cuotas estimadas y tasas).
// Nunca inventa precios ni promete préstamos; cuando el cliente quiere visitar o comprar, la página le pide nombre y WhatsApp.
const AIM='@cf/meta/llama-3.3-70b-instruct-fp8-fast',cuo=(K,t,n)=>{const r=t/1200;return r?K*r/(1-Math.pow(1+r,-n)):K/n},us=v=>'US$'+Math.round(v).toLocaleString('en-US');
async function asisDatos(){
  const [C,B,Co,Fx]=await Promise.all([catalogo().catch(()=>[]),sb('/tasas_bancos?select=entidad,moneda,tasa,deuda&moneda=in.(USD,DOP)&order=tasa.asc').then(r=>r.ok?r.json():[]).catch(()=>[]),sb('/tasas_cooperativas?select=nombre,tasa_min,tasa_max,plazo_meses,aprox&order=tasa_min.asc').then(r=>r.ok?r.json():[]).catch(()=>[]),fetch(TASA,{signal:AbortSignal.timeout(4000)}).then(r=>r.ok?r.json():{}).catch(()=>({}))]);
  const w=m=>{const L=B.filter(x=>x.moneda===m),S=L.reduce((s,x)=>s+ +x.deuda,0);return S?Math.round(L.reduce((s,x)=>s+x.tasa*x.deuda,0)/S*100)/100:null},tU=w('USD')||8.78,tD=w('DOP')||11.71,top=m=>B.filter(x=>x.moneda===m).slice(0,3).map(x=>`${x.entidad} ${(+x.tasa).toFixed(2)} %`).join('; ');
  const P=C.filter(p=>p.status!=='Vendida').map(p=>{const v=+p.price,ip=Math.max(20,(n=>n>0&&n<100?n:0)((+p.plan?.firma||0)+(+p.plan?.obra||0))),c=v&&!/^(solar|terreno|local|nave|finca)/i.test(p.type||'')?cuo(v*(1-ip/100),tU,240):0,ben=(p.ben||[])[0];return`- id ${p.id} | ${p.title} | ${p.type} en ${p.sector||p.zone}, ${p.city||p.prov} | ${+p.prd?'precio RD$'+Math.round(p.prd).toLocaleString('en-US'):v?'precio '+us(v):'precio a consultar'}${+p.beds?' | '+p.beds+' hab.':''}${+p.baths?' | '+(+p.baths)+' baños':''}${+p.m2?' | '+(+p.m2)+' m²':''}${+p.park?' | '+p.park+' parqueo(s)':''}${p.estado==='Lista'?' | lista para entrega':p.estado?' | '+p.estado:''}${c?' | cuota estimada '+us(c)+' al mes ('+ip+' % de inicial '+us(v*ip/100)+', 20 años, '+tU+' %)':''}${ben?' | beneficio: '+ben.t:''}`});
  return{P:P.join('\n'),tU,tD,top:`Dólares: ${top('USD')}. Pesos: ${top('DOP')}.`,coop:Co.map(x=>`${x.nombre} ${+x.tasa_max>+x.tasa_min?x.tasa_min+'–'+x.tasa_max:x.tasa_min} %${x.aprox?' (aproximada)':''}${x.plazo_meses?', plazo máximo '+x.plazo_meses/12+' años':''}`).join('; '),fx:+Fx.sell||0,ids:new Set(C.map(p=>p.id))};
}
async function asistente(req,env){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  if(!env.AI)return json({error:'El asistente no está disponible ahora.'},503);
  const t=await req.text();if(t.length>9000)return json({error:'Mensaje demasiado largo.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Solicitud no válida.'},400)}
  const M=(Array.isArray(d.m)?d.m:[]).slice(-12).map(x=>({role:x.r==='a'?'assistant':'user',content:String(x.t||'').slice(0,700)})).filter(x=>x.content.trim());
  if(!M.length||M[M.length-1].role!=='user')return json({error:'Escriba su pregunta.'},400);
  // Límite sencillo por dirección: 40 mensajes por hora.
  const ip=req.headers.get('CF-Connecting-IP')||'x',ck=new Request('https://soydueno.com/__asis/'+encodeURIComponent(ip)+'/'+new Date().toISOString().slice(0,13)),ca=caches.default,hit=await ca.match(ck),n=hit?+(await hit.text()):0;
  if(n>=40)return json({t:'Ha hecho muchas preguntas seguidas. Para seguir, escríbanos por WhatsApp y un asesor le atiende.',contacto:true,props:[]});
  await ca.put(ck,new Response(String(n+1),{headers:{'Cache-Control':'max-age=3600'}}));
  const D=await asisDatos(),pid=/^[a-z0-9-]{3,90}$/.test(d.p||'')?d.p:'';
  const S=`Usted es el asistente automático de Soy Dueño, un agente inmobiliario en la República Dominicana que vende propiedades y acompaña al comprador con el ejecutivo de préstamo y el abogado.
Reglas:
1. Responda siempre en español formal, tratando de «usted», en máximo 4 oraciones cortas o una lista corta. Sin emojis.
2. Use SOLO los datos de abajo. No invente precios, tasas, disponibilidad, amenidades ni ubicaciones. Si algo no está en los datos, diga que un asesor lo confirma.
3. La ubicación se da solo por sector y ciudad, nunca una dirección exacta.
4. Las cuotas son estimadas. Nunca prometa ni asegure la aprobación de un préstamo. No diga «preaprobación».
5. Si el cliente da otra inicial, otro plazo u otra tasa, calcule con cuota = préstamo × r ÷ (1 − (1 + r)^−meses), r = tasa ÷ 1200, y diga que es estimada.
6. Si el cliente quiere visitar, comprar, separar, hablar con una persona, o pide algo que usted no puede responder, invítelo a dejar su nombre y su WhatsApp y escriba al final la marca [[CONTACTO]].
7. Cada vez que recomiende o mencione propiedades del catálogo, escriba al final una marca [[P:id]] por cada una (máximo 3), con el id exacto del catálogo.
8. Si preguntan si es una persona, diga que es un asistente automático y que un asesor puede atenderle por WhatsApp.
9. Solo hable de bienes raíces, de las propiedades y del financiamiento de vivienda. Para otros temas, diga con amabilidad que solo puede ayudar con eso.
10. Diga «agente inmobiliario», nunca «casa de cambio».

Catálogo (${new Date().toISOString().slice(0,10)}):
${D.P||'Sin propiedades publicadas.'}

Tasas hipotecarias (Superintendencia de Bancos, promedio ponderado): préstamos en dólares ${D.tU} %, en pesos ${D.tD} %. Las más bajas: ${D.top}
Cooperativas (tasas que publican o aproximadas): ${D.coop||'sin datos'}.
${D.fx?`Tasa del dólar de referencia: RD$${D.fx.toFixed(2)}.`:''}
${pid?`El cliente está viendo la propiedad con id ${pid}.`:''}`;
  try{
    const r=await env.AI.run(AIM,{messages:[{role:'system',content:S},...M],max_tokens:450,temperature:.2});
    let x=String(r?.response||'').trim();if(!x)throw 0;
    const props=[...new Set([...x.matchAll(/\[\[P:([a-z0-9-]+)\]\]/g)].map(m=>m[1]).filter(i=>D.ids.has(i)))].slice(0,3),contacto=/\[\[CONTACTO\]\]/.test(x);
    x=x.replace(/\[\[(P:[a-z0-9-]+|CONTACTO)\]\]/g,'').replace(/\n{3,}/g,'\n\n').trim();
    return json({t:x,contacto,props});
  }catch{return json({error:'El asistente no pudo responder ahora. Intente de nuevo o escríbanos por WhatsApp.'},502)}
}
// Feria Soy Dueño: lo que necesita la página para calcular la cuota y mostrar lo que cabe en ella.
// Tasas hipotecarias promedio (Superintendencia de Bancos) y el catálogo vigente; nada se inventa en la página.
async function feria(){
  try{
    const [C,B,a,R]=await Promise.all([catalogo().catch(()=>[]),sb('/tasas_bancos?select=entidad,moneda,tasa,deuda&moneda=in.(USD,DOP)&order=tasa.asc').then(r=>r.ok?r.json():[]).catch(()=>[]),sb('/ajustes?select=whatsapp&id=eq.1').then(r=>r.ok?r.json():[]).catch(()=>[]),sb('/resenas_publicas?select=nombre,texto,estrellas&limit=12').then(r=>r.ok?r.json():[]).catch(()=>[])]);
    const w=m=>{const L=B.filter(x=>x.moneda===m),S=L.reduce((s,x)=>s+ +x.deuda,0);return S?Math.round(L.reduce((s,x)=>s+x.tasa*x.deuda,0)/S*100)/100:null};
    const P=C.filter(p=>p.status!=='Vendida'&&+p.price>0&&!/^(solar|terreno|local|nave|finca)/i.test(p.type||'')).map(p=>({id:p.id,t:p.title,ty:p.type,z:p.sector||p.zone||'',c:p.city||p.prov||'',u:+p.price,rd:+p.prd||0,f:p.foto||'',e:p.estado||'',h:+p.beds||0,b:+p.baths||0,m:+p.m2||0,ini:Math.max(20,(n=>n>0&&n<100?n:0)((+p.plan?.firma||0)+(+p.plan?.obra||0))),un:Array.isArray(p.unidades)&&p.unidades.length>1,s:!!p.star}));
    return json({tasaUsd:w('USD')||8.78,tasaDop:w('DOP')||11.71,whatsapp:a?.[0]?.whatsapp||'',propiedades:P,resenas:(R||[]).filter(x=>x&&x.texto&&+x.estrellas>=4).map(x=>({n:x.nombre,t:x.texto,e:+x.estrellas}))},200,'public, max-age=120');
  }catch{return json({error:'No disponible ahora.'},502)}
}
// Pantallas de publicidad en negocios aliados: lo publicado en soydueno.com, listo para mostrar.
// Solo datos públicos (los mismos de la página). Sin ubicación exacta ni datos internos.
async function pantallas(url){
  try{
    const [L,VE]=await Promise.all([catalogo(),sb('/vendidas_pantalla?select=id,title,type,zone,city,foto,vendida&order=vendida.desc&limit=10').then(r=>r.ok?r.json():[]).catch(()=>[])]),h=Date.now(),n=Math.min(Math.max(+url.searchParams.get('limite')||30,1),60),sk=(url.searchParams.get('socio')||'').toLowerCase(),so=SOCIOS[sk],tel=so?so.wa:'18098576995',telT='+1 '+tel.slice(1,4)+'-'+tel.slice(4,7)+'-'+tel.slice(7);
    const usd=v=>'US$'+Math.round(v).toLocaleString('en-US'),rd=v=>'RD$'+Math.round(v).toLocaleString('en-US');
    const P=L.filter(p=>p.status!=='Vendida'&&p.foto).map(p=>{
      const u=(p.unidades||[]).filter(x=>x&&+x.price>0),desde=u.length>1;
      const precio=+p.prd?rd(+p.prd):+p.price?(p.pso&&+p.m2?usd(p.price/p.m2)+' el m²':usd(+p.price)):'';
      const dias=p.at?(h-Date.parse(p.at))/864e5:99;
      return{id:p.id,titulo:p.title,tipo:p.type,zona:p.sector||p.zone||'',ciudad:p.city||p.prov||'',
        precio:+p.prd?+p.prd:+p.price||null,moneda:+p.prd?'DOP':'USD',precioTexto:precio?(desde?'Desde ':'')+precio:'Precio a consultar',negociable:!!p.neg,
        metros:+p.m2||null,habitaciones:+p.beds||null,banos:+p.baths||null,parqueos:+p.park||null,estado:p.estado||'',disponibilidad:p.status||'Disponible',
        nueva:dias<=10,foto:p.foto,fotos:(p.fotos||[p.foto]).slice(0,5),video:(p.videos||[])[0]||null,publicada:p.at||null,
        enlace:`${url.origin}/propiedad/${p.id}?de=pantalla${so?'&socio='+sk:''}`};
    }).sort((a,b)=>(b.publicada||'').localeCompare(a.publicada||'')).slice(0,n);
    // Vendidas de los últimos 30 días: salen con su sello, después de las disponibles (solo si la lista pública existe).
    for(const v of (Array.isArray(VE)?VE:[]))if(v&&v.foto)P.push({id:v.id,titulo:v.title,tipo:v.type,zona:v.zone||'',ciudad:v.city||'',precio:null,moneda:null,precioTexto:'Vendida',negociable:false,metros:null,habitaciones:null,banos:null,parqueos:null,estado:'',disponibilidad:'Vendida',nueva:false,foto:v.foto,fotos:[v.foto],publicada:v.vendida,enlace:`${url.origin}/?de=pantalla${so?'&socio='+sk:''}`});
    return new Response(JSON.stringify({marca:'Soy Dueño',web:url.origin,whatsapp:telT,socio:so?so.n:null,actualizado:new Date().toISOString(),total:P.length,propiedades:P}),{headers:{...SEG,'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=300','Access-Control-Allow-Origin':'*'}});
  }catch{return json({error:'No disponible ahora. Intente en unos minutos.'},502)}
}
export default{async fetch(req,env,ctx){
  const url=new URL(req.url),p=url.pathname;
  if(p==='/datos.js')return datos(req,env);
  if(p.startsWith('/og/'))return og(req,url,ctx);
  if(p==='/api/propiedad')return propiedad(url);
  if(p==='/sitemap.xml')return mapa(url);
  // La propiedad del día de Instagram (para el sticker de enlace de las historias): soydueno.com/hoy
  if(p==='/hoy'||p==='/hoy/'){const d=n=>new Date(Date.now()-4*36e5-n*864e5).toISOString().slice(0,10);for(const n of [0,1,2]){try{const r=await fetch(`${SUPA}/storage/v1/object/public/redes/marcas/hoy-${d(n)}.txt`,{cf:{cacheTtl:300}});if(r.ok){const j={id:(await r.text()).trim()};if(/^[a-z0-9-]+$/.test(j.id||''))return new Response(null,{status:302,headers:{Location:url.origin+'/propiedad/'+j.id+'?de=instagram','Cache-Control':'no-store'}})}}catch{}}return new Response(null,{status:302,headers:{Location:url.origin+'/?de=instagram','Cache-Control':'no-store'}})}
  // Direcciones generales que la gente escribe a mano: van a la portada en vez de una página en blanco.
  if(/^\/(propiedades|propiedad|zonas|seleccion|comparar|buscar|inicio|index\.html)\/?$/.test(p))return Response.redirect(url.origin+'/'+url.search,301);
  if(p==='/'||/^\/(propiedad|propiedades)\/[a-z0-9-]+\/?$/.test(p)||/^\/propiedades\/[a-z0-9-]+\/[a-z0-9-]+\/?$/.test(p)||/^\/zonas\/[a-z0-9-]+\/?$/.test(p)||/^\/guias(\/[a-z0-9-]+)?\/?$/.test(p)||/^\/(seleccion|comparar)\/[a-z0-9~-]+\/?$/.test(p))return pagina(req,env,url);
  if(p==='/api/solicitud')return solicitud(req);
  if(p==='/api/interes')return interes(req);
  if(p==='/api/evento')return evento(req);
  if(p==='/api/equipo')return marcaEquipo(req);
  if(p==='/api/coop')return coop(url);
  if(p==='/api/geo')return geo(url);
  if(p==='/api/asistente')return asistente(req,env);
  if(p==='/api/tasa')return tasa(req);
  if(p==='/api/feria')return feria();
  if(p==='/api/pantallas')return pantallas(url);
  // Dirección corta por socio: soydueno.com/pantalla/arnaldo (pantalla) y soydueno.com/api/pantallas/arnaldo (datos).
  {const m=/^\/(api\/pantallas|pantalla)\/([a-z]+)\/?$/.exec(p);if(m&&SOCIOS[m[2]]){if(m[1]==='pantalla')return env.ASSETS.fetch(new Request(url.origin+'/pantalla/',req));url.searchParams.set('socio',m[2]);return pantallas(url)}}
  if(p==='/api/mapa')return enlaceMapa(url);
  const r=await env.ASSETS.fetch(req),h=new Headers(r.headers);
  if(r.status===404&&req.method==='GET'&&(req.headers.get('Accept')||'').includes('text/html')&&!/\.[a-z0-9]{2,5}$/i.test(p)&&!p.startsWith('/api/')){const x=await env.ASSETS.fetch(new Request(url.origin+'/')),hx=new Headers(x.headers);for(const k in SEG)hx.set(k,SEG[k]);hx.set('Cache-Control','no-cache');hx.set('X-Robots-Tag','noindex');return new Response(x.body,{status:404,headers:hx})}for(const k in SEG)h.set(k,SEG[k]);if((h.get('Content-Type')||'').includes('text/html'))h.set('Cache-Control','no-cache');
  if(p==='/panel'||p.startsWith('/panel/')||p==='/propietario'||p.startsWith('/propietario/')||p==='/desarrollador'||p.startsWith('/desarrollador/')){if(p.startsWith('/propietario')||p.startsWith('/desarrollador'))h.set('Referrer-Policy','no-referrer');h.set('X-Robots-Tag','noindex, nofollow');h.set('Cache-Control','no-cache');h.set('Content-Security-Policy',CSP)}
  // Videos: atender pedidos por partes (Range) para que el teléfono pueda adelantar, atrasar y abrir en pantalla completa.
  if(r.status===200&&/^video\//.test(h.get('Content-Type')||'')){h.set('Accept-Ranges','bytes');const m=/^bytes=(\d*)-(\d*)$/.exec((req.headers.get('Range')||'').trim());if(m&&(m[1]||m[2])){const buf=await r.arrayBuffer(),n=buf.byteLength;let a=m[1]?+m[1]:Math.max(0,n-+m[2]),b=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;if(!m[1])b=n-1;if(a>=n||a>b){h.set('Content-Range',`bytes */${n}`);h.delete('Content-Length');return new Response(null,{status:416,headers:h})}h.set('Content-Range',`bytes ${a}-${b}/${n}`);h.set('Content-Length',String(b-a+1));return new Response(req.method==='HEAD'?null:buf.slice(a,b+1),{status:206,headers:h})}}
  return new Response(r.body,{status:r.status,headers:h});
}};
