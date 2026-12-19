// Soy Dueño. Catálogo y solicitudes en Supabase; tasa de referencia de Panora Exchange.
// La clave es la publicable: solo permite leer lo publicado y enviar una solicitud.
import PROV from './provincias.js';
const BASE='https://iupuqxexefuypcypdpil.supabase.co/rest/v1',CLAVE='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
const TASA='https://app.panorard.com/api/public/reference-rates';
const SEG={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'};
const SUPA='https://iupuqxexefuypcypdpil.supabase.co';
const CSP=`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' ${SUPA} data: blob:; media-src 'self' ${SUPA} blob:; connect-src 'self' ${SUPA} ${SUPA.replace('https','wss')} https://tiles.openfreemap.org https://photon.komoot.io; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
const ok=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const json=(o,s=200,c='no-store')=>new Response(JSON.stringify(o),{status:s,headers:{...SEG,'Content-Type':'application/json; charset=utf-8','Cache-Control':c}});
const sb=(ruta,o={})=>fetch(BASE+ruta,{...o,headers:{apikey:CLAVE,'Content-Type':'application/json',...o.headers},signal:AbortSignal.timeout(6000)});
// Para la lista solo viaja lo necesario; el detalle de cada propiedad se pide al abrirla. Así aguanta miles.
const CAMPOS='id,title,type,zone,prov,city,sector,price,beds,baths,park,m2,status,estado,star,foto,nf,videos,lat,lng,ben';
async function catalogo(campos=CAMPOS){
  const L=[];for(let i=0;i<10000;i+=1000){const r=await sb(`/catalogo?select=${campos}&order=star.desc,at.desc,id.asc&limit=1000&offset=${i}`);if(!r.ok)throw 0;const a=await r.json();L.push(...a);if(a.length<1000)break}
  return L;
}
const una=async id=>{if(!/^[a-z0-9-]{3,90}$/.test(id))return null;const r=await sb('/catalogo?select=*&id=eq.'+id);if(!r.ok)throw 0;const [p]=await r.json();if(!p)return null;return{...p,plan:p.plan||undefined}};
async function datos(req,env){
  try{
    const [a,L]=await Promise.all([sb('/ajustes?select=whatsapp,correo,tasa_tipo&id=eq.1'),catalogo()]);
    if(!a.ok)throw 0;
    const [aj]=await a.json(),det=L.length===1?await una(L[0].id):undefined;
    const o={whatsapp:aj?.whatsapp||'',correo:aj?.correo||'',muestra:false,tasaTipo:aj?.tasa_tipo||'venta',propiedades:L,det};
    return new Response('window.SITIO='+JSON.stringify(o).replace(/</g,'\\u003c')+';\n',{headers:{...SEG,'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=30'}});
  }catch{return env.ASSETS.fetch(req)}
}
async function propiedad(url){
  try{const p=await una(url.searchParams.get('id')||'');return p?json(p,200,'public, max-age=30'):json({error:'Esta propiedad ya no está disponible.'},404)}catch{return json({error:'No se pudo abrir la propiedad.'},502)}
}
// Cada propiedad y cada provincia tienen su propia dirección, con su título y su foto al compartirse.
const he=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function pagina(req,env,url){
  const [,k,id]=url.pathname.split('/');let ti='',de='',fo='',pre='',st=200;
  if(k==='propiedades'){if(!PROV[id])return Response.redirect(url.origin+'/',302);ti=`Propiedades en venta en ${PROV[id]}`;de=`Apartamentos, casas, villas y solares en venta en ${PROV[id]}, República Dominicana. Vea las fotos y coordine su visita.`}
  else if(k==='seleccion'){const ids=[...new Set((id||'').split('~').filter(Boolean))].slice(0,10),C=await catalogo().catch(()=>[]),L=ids.map(x=>C.find(y=>y.id===x)).filter(Boolean);if(!L.length)return Response.redirect(url.origin+'/',302);ti=`${L.length} ${L.length===1?'propiedad seleccionada':'propiedades seleccionadas'} para usted`;de=L.map(x=>x.title).join(', ')+'.';fo=L.find(x=>x.foto)?.foto||'';}
  else{const p=await una(id||'').catch(()=>null);if(!p)st=404;else{const m=+p.price?', US$'+Math.round(p.price).toLocaleString('en-US'):'';ti=`${p.title}, ${p.zone}${m}`;de=[`${p.type} en venta en ${p.zone}`,+p.beds&&`${p.beds} hab.`,+p.baths&&`${String(+p.baths).replace(/\.5$/,'½')} baños`,+p.m2&&`${+p.m2} m²`,p.videos?.length&&'con video'].filter(Boolean).join(', ')+'.';fo=p.foto;pre=`<script>window.DET=${JSON.stringify(p).replace(/</g,'\\u003c')}</script>`}}
  let h=await(await env.ASSETS.fetch(new Request(url.origin+'/'))).text();const u=url.origin+url.pathname,og=(n,v)=>{h=h.replace(new RegExp(`(<meta property="og:${n}" content=")[^"]*`),(_,a)=>a+he(v))};
  if(ti){h=h.replace(/<title>[^<]*/,()=>`<title>${he(ti)} | Soy Dueño`).replace(/(<meta name="description" content=")[^"]*/,(_,a)=>a+he(de));og('title',ti);og('description',de);og('url',u);if(fo)og('image',new URL(fo,url.origin).href)}
  h=h.replace('</head>',()=>`<link rel="canonical" href="${he(u)}">${k==='seleccion'?'<meta name="robots" content="noindex">':''}</head>`).replace('<script src="/datos.js">',()=>pre+'<script src="/datos.js">');
  return new Response(h,{status:st,headers:{...SEG,'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=0, must-revalidate'}});
}
async function mapa(url){
  let L=[];try{L=await catalogo('id,prov')}catch{}const ps=new Set(L.map(x=>x.prov)),U=['/',...Object.entries(PROV).filter(x=>ps.has(x[1])).map(x=>'/propiedades/'+x[0]),...L.map(x=>'/propiedad/'+x.id)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${U.map(u=>`<url><loc>${url.origin}${u}</loc></url>`).join('')}</urlset>`,{headers:{...SEG,'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=600'}});
}
async function solicitud(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  const t=await req.text();if(t.length>4000)return json({error:'Solicitud demasiado larga.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Solicitud no válida.'},400)}
  try{
    const r=await sb('/rpc/enviar_solicitud',{method:'POST',body:JSON.stringify({p_clase:d.clase,p_nombre:d.nombre,p_telefono:d.telefono,p_detalle:d.detalle||{},p_autoriza:d.autoriza===true})});
    if(r.ok){const a=d.alerta;if(a&&typeof a==='object'&&+a.cuota>0){await sb('/rpc/guardar_cuota',{method:'POST',body:JSON.stringify({p_nombre:d.nombre,p_telefono:d.telefono,p_cuota:+a.cuota,p_inicial:+a.inicial||20,p_inicial_monto:+a.inicial_monto||0,p_plazo:+a.plazo||20,p_moneda:a.moneda==='RD'?'RD':'USD',p_propiedad:String(a.propiedad||''),p_autoriza:d.autoriza===true})}).catch(()=>null)}return json({ok:true})}
    const e=await r.json().catch(()=>({}));return json({error:e.code==='P0001'?e.message:'No se pudo guardar la solicitud.'},e.code==='P0001'?400:502);
  }catch{return json({error:'No se pudo guardar la solicitud.'},502)}
}
// Señal anónima de interés. No guarda nombre, teléfono ni dirección IP.
async function interes(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  if(/bot|crawl|spider|preview|headless/i.test(req.headers.get('User-Agent')||''))return json({ok:true});
  const t=await req.text();if(t.length>400)return json({error:'Señal no válida.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Señal no válida.'},400)}
  try{const r=await sb('/rpc/registrar_interes',{method:'POST',body:JSON.stringify({p_sesion:d.sesion,p_clase:d.clase,p_propiedad:String(d.propiedad||''),p_origen:String(d.origen||'')})});return json({ok:r.ok},r.ok?200:400)}catch{return json({ok:false},502)}
}
// Eventos de analítica (anónimos). No guarda nombre, teléfono ni dirección IP.
async function evento(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  if(/bot|crawl|spider|preview|headless/i.test(req.headers.get('User-Agent')||''))return json({ok:true});
  const t=await req.text();if(t.length>800)return json({error:'Evento no válido.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Evento no válido.'},400)}
  try{const r=await sb('/rpc/registrar_evento',{method:'POST',body:JSON.stringify({p_sesion:d.sesion,p_evento:d.evento,p_propiedad:String(d.propiedad||''),p_datos:d.datos&&typeof d.datos==='object'?d.datos:{},p_origen:String(d.origen||'')})});return json({ok:r.ok},r.ok?200:400)}catch{return json({ok:false},502)}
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
export default{async fetch(req,env){
  const url=new URL(req.url),p=url.pathname;
  if(p==='/datos.js')return datos(req,env);
  if(p==='/api/propiedad')return propiedad(url);
  if(p==='/sitemap.xml')return mapa(url);
  if(/^\/(propiedad|propiedades)\/[a-z0-9-]+\/?$/.test(p)||/^\/seleccion\/[a-z0-9~-]+\/?$/.test(p))return pagina(req,env,url);
  if(p==='/api/solicitud')return solicitud(req);
  if(p==='/api/interes')return interes(req);
  if(p==='/api/evento')return evento(req);
  if(p==='/api/coop')return coop(url);
  if(p==='/api/geo')return geo(url);
  if(p==='/api/tasa')return tasa(req);
  if(p==='/api/mapa')return enlaceMapa(url);
  const r=await env.ASSETS.fetch(req),h=new Headers(r.headers);for(const k in SEG)h.set(k,SEG[k]);if((h.get('Content-Type')||'').includes('text/html'))h.set('Cache-Control','no-cache');
  if(p==='/panel'||p.startsWith('/panel/')||p==='/propietario'||p.startsWith('/propietario/')||p==='/desarrollador'||p.startsWith('/desarrollador/')){if(p.startsWith('/propietario')||p.startsWith('/desarrollador'))h.set('Referrer-Policy','no-referrer');h.set('X-Robots-Tag','noindex, nofollow');h.set('Cache-Control','no-cache');h.set('Content-Security-Policy',CSP)}
  return new Response(r.body,{status:r.status,headers:h});
}};
