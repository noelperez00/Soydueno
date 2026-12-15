// Trae la tasa de referencia que Panora Exchange ya publica. Solo lectura, sin claves ni datos de clientes.
const ORIGEN='https://app.panorard.com/api/public/reference-rates';
const ok=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':s===200?'public, max-age=60':'no-store','X-Content-Type-Options':'nosniff'}});
export default{async fetch(req,env){
  if(new URL(req.url).pathname!=='/api/tasa')return env.ASSETS.fetch(req);
  if(req.method!=='GET')return json({error:'Método no permitido.'},405);
  try{
    const r=await fetch(ORIGEN,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000)});
    const d=r.ok?await r.json():{};
    if(d.base!=='USD'||d.quote!=='DOP'||!['current','stale'].includes(d.status)||!ok(d.buy)||!ok(d.sell)||!Number.isFinite(Date.parse(d.updatedAt)))return json({error:'Tasa no disponible.'},503);
    return json({compra:d.buy,venta:d.sell,fecha:d.updatedAt});
  }catch{return json({error:'Tasa no disponible.'},503)}
}};
