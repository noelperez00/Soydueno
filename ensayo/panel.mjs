import {chromium,devices} from 'playwright';
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 WhatsApp/2.24'});
const pg=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
for(const id of ['vivalty-luxury-tower','paseo-framboyan','penthouse-cerro-alto']){
 for(const u of [`https://soydueno.com/propiedad/${id}?de=whatsapp`,`https://soydueno.com/propiedad/${id}`]){
  const r=await pg.goto(u,{waitUntil:'networkidle'}).catch(e=>({status:()=>'ERR '+e.message.slice(0,80)}));
  console.log('R',r.status(),u,'->',pg.url(),'|',(await pg.title().catch(()=>'')).slice(0,60));
 }}
console.log('R errores',err.length,err.slice(0,3).join(' / '));
await b.close();
