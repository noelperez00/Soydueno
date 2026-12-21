import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.addInitScript(()=>{window.__abre=[];window.open=(u)=>{window.__abre.push(String(u));return null};try{navigator.clipboard.writeText=async t=>{window.__clip=t}}catch{}});
for(const id of ['elevare','paseo-framboyan','siena','riviera-golf-playa-dorada']){
 await g.goto('https://soydueno.com/propiedad/'+id);await g.waitForTimeout(3500);
 const t=await g.innerText('body');const m=t.match(/Cuota estimada[^\n]{0,80}/);const sl=await g.locator('#cI').inputValue().catch(()=>'-');
 console.log('R',id,'|',m?m[0]:'(sin cuota)','| deslizador',sl);
}
await g.goto('https://soydueno.com/');await g.waitForTimeout(3500);
console.log('R tarjetas',(await g.locator('[data-sp]').allInnerTexts()).slice(0,40).filter((v,i,a)=>a.indexOf(v)===i).join(' / '));
const r=await fetch('https://iupuqxexefuypcypdpil.supabase.co/functions/v1/tarjeta?id=elevare');console.log('R tarjeta',r.status,r.headers.get('content-type'));fs.writeFileSync('cap/tarjeta.jpg',Buffer.from(await r.arrayBuffer()));
console.log('R errores',er.length,er.slice(0,2).join(' | '));await b.close();
