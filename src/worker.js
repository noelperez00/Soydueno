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
const CAMPOS='id,title,type,zone,prov,city,sector,price,beds,baths,park,m2,status,estado,star,foto,nf,videos,lat,lng,ben,at,baj,pop';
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
  else if(k==='comparar'){const ids=[...new Set((id||'').split('~').filter(Boolean))].slice(0,3),C=await catalogo().catch(()=>[]),L=ids.map(x=>C.find(y=>y.id===x)).filter(Boolean);if(L.length<2)return Response.redirect(url.origin+'/',302);ti=`Comparar ${L.length} propiedades`;de=L.map(x=>x.title).join(' vs. ')+'.';fo=L.find(x=>x.foto)?.foto||'';}
  else{const p=await una(id||'').catch(()=>null);if(!p)st=404;else{const m=+p.price?', US$'+Math.round(p.price).toLocaleString('en-US'):'';ti=`${p.title}, ${p.zone}${m}`;de=[`${p.type} en venta en ${p.zone}`,+p.beds&&`${p.beds} hab.`,+p.baths&&`${String(+p.baths).replace(/\.5$/,'½')} baños`,+p.m2&&`${+p.m2} m²`,p.videos?.length&&'con video'].filter(Boolean).join(', ')+'.';fo=p.foto;pre=`<script>window.DET=${JSON.stringify(p).replace(/</g,'\\u003c')}</script>`}}
  let h=await(await env.ASSETS.fetch(new Request(url.origin+'/'))).text();const u=url.origin+url.pathname,og=(n,v)=>{h=h.replace(new RegExp(`(<meta property="og:${n}" content=")[^"]*`),(_,a)=>a+he(v))};
  if(ti){h=h.replace(/<title>[^<]*/,()=>`<title>${he(ti)} | Soy Dueño`).replace(/(<meta name="description" content=")[^"]*/,(_,a)=>a+he(de));og('title',ti);og('description',de);og('url',u);if(fo)og('image',new URL(fo,url.origin).href)}
  h=h.replace('</head>',()=>`<link rel="canonical" href="${he(u)}">${k==='seleccion'||k==='comparar'?'<meta name="robots" content="noindex">':''}</head>`).replace('<script src="/datos.js">',()=>pre+'<script src="/datos.js">');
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
    if(r.ok){const a=d.alerta;if(a&&typeof a==='object'&&!a.propiedad&&a.busqueda&&typeof a.busqueda==='object'){await sb('/rpc/guardar_busqueda',{method:'POST',body:JSON.stringify({p_nombre:d.nombre,p_telefono:d.telefono,p_busqueda:a.busqueda,p_cuota:+a.cuota>0?+a.cuota:null,p_inicial:+a.inicial||20,p_inicial_monto:+a.inicial_monto||0,p_plazo:+a.plazo||20,p_moneda:a.moneda==='RD'?'RD':'USD',p_autoriza:d.autoriza===true})}).catch(()=>null)}else if(a&&typeof a==='object'&&+a.cuota>0){await sb('/rpc/guardar_cuota',{method:'POST',body:JSON.stringify({p_nombre:d.nombre,p_telefono:d.telefono,p_cuota:+a.cuota,p_inicial:+a.inicial||20,p_inicial_monto:+a.inicial_monto||0,p_plazo:+a.plazo||20,p_moneda:a.moneda==='RD'?'RD':'USD',p_propiedad:String(a.propiedad||''),p_autoriza:d.autoriza===true})}).catch(()=>null)}return json({ok:true})}
    const e=await r.json().catch(()=>({}));return json({error:e.code==='P0001'?e.message:'No se pudo guardar la solicitud.'},e.code==='P0001'?400:502);
  }catch{return json({error:'No se pudo guardar la solicitud.'},502)}
}
// Qué hay cerca: los lugares más próximos al punto del sector (nunca la dirección exacta), leídos de OpenStreetMap con Photon,
// y los minutos en carro con OSRM. Se guarda 30 días por punto. Sin ruta, solo se dan los kilómetros en línea recta; nunca se inventan minutos.
const CERCA=[['uni','Universidad',[['amenity:university',10]],n=>!/^edificio\b/i.test(n)],
 ['col','Escuela o colegio',[['amenity:school',3]],()=>true],
 ['sup','Supermercado',[['shop:supermarket',5]],n=>!/colmad|modelo|fun\b/i.test(n)&&/super|sirena|jumbo|bravo|nacional|pola|\bol[eé]\b|market|hiper|pricesmart|carrefour|iberia|plaza lama|mercado/i.test(n)],
 ['hos','Hospital o clínica',[['amenity:hospital',8],['amenity:clinic',5]],n=>!/laborator|farmac|dental|odonto|[oó]ptic|veterin|prestadora/i.test(n)],
 ['cc','Centro comercial',[['shop:mall',8]],n=>/mall|plaza|centro comercial|galer[ií]a|multicentro|bella terra|colinas/i.test(n)]];
// Aeropuertos internacionales del país (código IATA y coordenadas de la terminal).
const AER=[['Aeropuerto Internacional del Cibao',19.406,-70.605],['Aeropuerto Internacional Gregorio Luperón',19.758,-70.570],['Aeropuerto Internacional de Las Américas',18.430,-69.669],['Aeropuerto Internacional de Punta Cana',18.567,-68.363],['Aeropuerto Internacional de La Romana',18.451,-68.912],['Aeropuerto Internacional de Samaná El Catey',19.267,-69.742],['Aeropuerto Internacional La Isabela',18.573,-69.986]];
const kmD=(a,b,c,d)=>{const R=Math.PI/180,x=Math.sin((c-a)*R/2)**2+Math.cos(a*R)*Math.cos(c*R)*Math.sin((d-b)*R/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const capN=t=>String(t||'').trim().replace(/\s+/g,' ').replace(/ (De|Del|Y) /g,(m,w)=>' '+w.toLowerCase()+' ').replace(/^./,c=>c.toLocaleUpperCase('es'));
async function cerca(url){
  const la=Math.round(+url.searchParams.get('lat')*1000)/1000,ln=Math.round(+url.searchParams.get('lng')*1000)/1000;
  if(!(la>17.3&&la<20.1&&ln>-72.1&&ln<-68.2))return json({error:'Punto no válido.'},400);
  const key=new Request(`https://soydueno.com/api/cerca?lat=${la}&lng=${ln}&v=5`),c=caches.default,hit=await c.match(key);if(hit)return hit;
  const H={'User-Agent':'SoyDueno/1.0 (https://soydueno.com)'},X=[];
  const G=[];for(const [k,t,Q,ok] of CERCA){const g=await (async()=>{const L=[];for(const [tag,r] of Q){try{let x;for(let n=0;n<4;n++){if(n)await new Promise(z=>setTimeout(z,350*n));x=await fetch(`https://photon.komoot.io/reverse?lat=${la}&lon=${ln}&radius=${r}&limit=8&osm_tag=${tag}`,{headers:H,signal:AbortSignal.timeout(8000)});if(x.ok||x.status<500)break}if(!x.ok)X.push(tag+':'+x.status);else for(const f of (await x.json()).features||[]){const n=capN(f.properties?.name),[x2,y2]=f.geometry?.coordinates||[];if(n&&y2!=null&&ok(n))L.push({n,y:y2,x:x2,d:kmD(la,ln,y2,x2)})}}catch(e){X.push(tag+':'+(e?.name||'error'))}if(L.length>=3)break}
    const u=[],vi=new Set();for(const o of L.sort((a,b)=>a.d-b.d)){if(vi.has(o.n))continue;vi.add(o.n);u.push(o);if(u.length>=3)break}return u.length?{k,t,u}:null})();if(g)G.push(g)}
  const a=AER.map(([n,y,x])=>({n,y,x,d:kmD(la,ln,y,x)})).sort((p,q)=>p.d-q.d)[0];G.push({k:'aer',t:'Aeropuerto',u:[a]});
  const P=G.flatMap(g=>g.u);let D=null;
  try{const r=await fetch(`https://router.project-osrm.org/table/v1/driving/${ln},${la};${P.map(o=>o.x.toFixed(5)+','+o.y.toFixed(5)).join(';')}?sources=0&annotations=duration,distance`,{headers:H,signal:AbortSignal.timeout(12000)});if(r.ok){const j=await r.json();if(j.code==='Ok')D={t:j.durations[0].slice(1),m:j.distances[0].slice(1)}}}catch{}
  let i=0;const L=G.map(g=>{const c=g.u.map(o=>{const s=D?.t[i]??null,m=D?.m[i]??null;i++;return{...o,s,m}});const b=D?c.filter(o=>o.s!=null).sort((p,q)=>p.s-q.s)[0]:c[0];if(!b)return null;return{k:g.k,t:g.t,n:b.n,min:b.s!=null?Math.max(1,Math.round(b.s/60)):null,km:Math.round((b.m!=null?b.m/1000:b.d)*10)/10}}).filter(Boolean);
  const comp=D&&!X.length,res=json({L,lat:la,lng:ln,...(X.length?{x:X}:{})},200,`public, max-age=${comp?2592000:600}`);if(comp)await c.put(key,res.clone());return res;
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
// Asistente automático de Soy Dueño: contesta solo con los datos reales del sitio (propiedades, cuotas estimadas y tasas).
// Nunca inventa precios ni promete préstamos; cuando el cliente quiere visitar o comprar, la página le pide nombre y WhatsApp.
const AIM='@cf/meta/llama-3.3-70b-instruct-fp8-fast',cuo=(K,t,n)=>{const r=t/1200;return r?K*r/(1-Math.pow(1+r,-n)):K/n},us=v=>'US$'+Math.round(v).toLocaleString('en-US');
async function asisDatos(){
  const [C,B,Co,Fx]=await Promise.all([catalogo().catch(()=>[]),sb('/tasas_bancos?select=entidad,moneda,tasa,deuda&moneda=in.(USD,DOP)&order=tasa.asc').then(r=>r.ok?r.json():[]).catch(()=>[]),sb('/tasas_cooperativas?select=nombre,tasa_min,tasa_max,plazo_meses,aprox&order=tasa_min.asc').then(r=>r.ok?r.json():[]).catch(()=>[]),fetch(TASA,{signal:AbortSignal.timeout(4000)}).then(r=>r.ok?r.json():{}).catch(()=>({}))]);
  const w=m=>{const L=B.filter(x=>x.moneda===m),S=L.reduce((s,x)=>s+ +x.deuda,0);return S?Math.round(L.reduce((s,x)=>s+x.tasa*x.deuda,0)/S*100)/100:null},tU=w('USD')||8.78,tD=w('DOP')||11.71,top=m=>B.filter(x=>x.moneda===m).slice(0,3).map(x=>`${x.entidad} ${(+x.tasa).toFixed(2)} %`).join('; ');
  const P=C.filter(p=>p.status!=='Vendida').map(p=>{const v=+p.price,c=v?cuo(v*.8,tU,240):0,ben=(p.ben||[])[0];return`- id ${p.id} | ${p.title} | ${p.type} en ${p.sector||p.zone}, ${p.city||p.prov} | ${v?'precio '+us(v):'precio a consultar'}${+p.beds?' | '+p.beds+' hab.':''}${+p.baths?' | '+(+p.baths)+' baños':''}${+p.m2?' | '+(+p.m2)+' m²':''}${+p.park?' | '+p.park+' parqueo(s)':''}${p.estado==='Lista'?' | lista para entrega':p.estado?' | '+p.estado:''}${c?' | cuota estimada '+us(c)+' al mes (20 % de inicial '+us(v*.2)+', 20 años, '+tU+' %)':''}${ben?' | beneficio: '+ben.t:''}`});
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
${D.fx?`Tasa del dólar de referencia (Panora Exchange): RD$${D.fx.toFixed(2)}.`:''}
${pid?`El cliente está viendo la propiedad con id ${pid}.`:''}`;
  try{
    const r=await env.AI.run(AIM,{messages:[{role:'system',content:S},...M],max_tokens:450,temperature:.2});
    let x=String(r?.response||'').trim();if(!x)throw 0;
    const props=[...new Set([...x.matchAll(/\[\[P:([a-z0-9-]+)\]\]/g)].map(m=>m[1]).filter(i=>D.ids.has(i)))].slice(0,3),contacto=/\[\[CONTACTO\]\]/.test(x);
    x=x.replace(/\[\[(P:[a-z0-9-]+|CONTACTO)\]\]/g,'').replace(/\n{3,}/g,'\n\n').trim();
    return json({t:x,contacto,props});
  }catch{return json({error:'El asistente no pudo responder ahora. Intente de nuevo o escríbanos por WhatsApp.'},502)}
}
export default{async fetch(req,env){
  const url=new URL(req.url),p=url.pathname;
  if(p==='/datos.js')return datos(req,env);
  if(p==='/api/propiedad')return propiedad(url);
  if(p==='/sitemap.xml')return mapa(url);
  if(/^\/(propiedad|propiedades)\/[a-z0-9-]+\/?$/.test(p)||/^\/(seleccion|comparar)\/[a-z0-9~-]+\/?$/.test(p))return pagina(req,env,url);
  if(p==='/api/solicitud')return solicitud(req);
  if(p==='/api/interes')return interes(req);
  if(p==='/api/evento')return evento(req);
  if(p==='/api/coop')return coop(url);
  if(p==='/api/geo')return geo(url);
  if(p==='/api/asistente')return asistente(req,env);
  if(p==='/api/tasa')return tasa(req);
  if(p==='/api/mapa')return enlaceMapa(url);
  if(p==='/api/cerca')return cerca(url);
  const r=await env.ASSETS.fetch(req),h=new Headers(r.headers);for(const k in SEG)h.set(k,SEG[k]);if((h.get('Content-Type')||'').includes('text/html'))h.set('Cache-Control','no-cache');
  if(p==='/panel'||p.startsWith('/panel/')||p==='/propietario'||p.startsWith('/propietario/')||p==='/desarrollador'||p.startsWith('/desarrollador/')){if(p.startsWith('/propietario')||p.startsWith('/desarrollador'))h.set('Referrer-Policy','no-referrer');h.set('X-Robots-Tag','noindex, nofollow');h.set('Cache-Control','no-cache');h.set('Content-Security-Policy',CSP)}
  return new Response(r.body,{status:r.status,headers:h});
}};
