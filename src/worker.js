// Soy Dueño. Catálogo y solicitudes en Supabase; tasa de referencia de Panora Exchange.
// La clave es la publicable: solo permite leer lo publicado y enviar una solicitud.
const BASE='https://iupuqxexefuypcypdpil.supabase.co/rest/v1',CLAVE='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
const TASA='https://app.panorard.com/api/public/reference-rates';
const SEG={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'};
const SUPA='https://iupuqxexefuypcypdpil.supabase.co';
const CSP=`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' ${SUPA} data: blob:; connect-src 'self' ${SUPA} ${SUPA.replace('https','wss')}; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
const ok=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const json=(o,s=200,c='no-store')=>new Response(JSON.stringify(o),{status:s,headers:{...SEG,'Content-Type':'application/json; charset=utf-8','Cache-Control':c}});
const sb=(ruta,o={})=>fetch(BASE+ruta,{...o,headers:{apikey:CLAVE,'Content-Type':'application/json',...o.headers},signal:AbortSignal.timeout(6000)});
async function datos(req,env){
  try{
    const [a,p]=await Promise.all([sb('/ajustes?select=whatsapp,correo,tasa_tipo&id=eq.1'),sb('/catalogo?select=*&order=price.asc&limit=500')]);
    if(!a.ok||!p.ok)throw 0;
    const [aj]=await a.json(),L=(await p.json()).map(x=>({...x,plan:x.plan||undefined}));
    const o={whatsapp:aj?.whatsapp||'',correo:aj?.correo||'',muestra:false,tasaTipo:aj?.tasa_tipo||'venta',propiedades:L};
    return new Response('window.SITIO='+JSON.stringify(o).replace(/</g,'\\u003c')+';\n',{headers:{...SEG,'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=30'}});
  }catch{return env.ASSETS.fetch(req)}
}
async function solicitud(req){
  if(req.method!=='POST')return json({error:'Método no permitido.'},405);
  const or=req.headers.get('Origin');if(or&&or!==new URL(req.url).origin)return json({error:'Origen no permitido.'},403);
  const t=await req.text();if(t.length>4000)return json({error:'Solicitud demasiado larga.'},413);
  let d;try{d=JSON.parse(t)}catch{return json({error:'Solicitud no válida.'},400)}
  try{
    const r=await sb('/rpc/enviar_solicitud',{method:'POST',body:JSON.stringify({p_clase:d.clase,p_nombre:d.nombre,p_telefono:d.telefono,p_detalle:d.detalle||{},p_autoriza:d.autoriza===true})});
    if(r.ok)return json({ok:true});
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
async function tasa(req){
  if(req.method!=='GET')return json({error:'Método no permitido.'},405);
  try{
    const r=await fetch(TASA,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000)}),d=r.ok?await r.json():{};
    if(d.base!=='USD'||d.quote!=='DOP'||!['current','stale'].includes(d.status)||!ok(d.buy)||!ok(d.sell)||!Number.isFinite(Date.parse(d.updatedAt)))return json({error:'Tasa no disponible.'},503);
    return json({compra:d.buy,venta:d.sell,fecha:d.updatedAt},200,'public, max-age=60');
  }catch{return json({error:'Tasa no disponible.'},503)}
}
export default{async fetch(req,env){
  const p=new URL(req.url).pathname;
  if(p==='/datos.js')return datos(req,env);
  if(p==='/api/solicitud')return solicitud(req);
  if(p==='/api/interes')return interes(req);
  if(p==='/api/tasa')return tasa(req);
  const r=await env.ASSETS.fetch(req),h=new Headers(r.headers);for(const k in SEG)h.set(k,SEG[k]);
  if(p==='/panel'||p.startsWith('/panel/')||p==='/propietario'||p.startsWith('/propietario/')){if(p.startsWith('/propietario'))h.set('Referrer-Policy','no-referrer');h.set('X-Robots-Tag','noindex, nofollow');h.set('Cache-Control','no-cache');h.set('Content-Security-Policy',CSP)}
  return new Response(r.body,{status:r.status,headers:h});
}};
