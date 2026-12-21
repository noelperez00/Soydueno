import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/ri-residences');await g.waitForTimeout(3500);
console.log('R banda',(await g.innerText('.obb').catch(()=>'NO')).replace(/\n/g,' | '),'| avance',(await g.innerText('.obl').catch(()=>'')).replace(/\n/g,' '),'| sello',await g.locator('.obv').count());
await g.screenshot({path:'cap/ri1.png'});await g.evaluate(()=>scrollTo(0,420));await g.waitForTimeout(400);await g.screenshot({path:'cap/ri2.png'});
await g.goto('https://soydueno.com/propiedades/santiago');await g.waitForTimeout(3000);console.log('R etiquetas',await g.evaluate(()=>[...document.querySelectorAll('.et.eo')].map(e=>e.textContent).join(', ')));
// Con constructora verificada (simulado solo en este navegador)
const c2=await b.newContext({...devices['iPhone 13']});await c2.route('**/datos.js*',async r=>{const res=await r.fetch();let t=await res.text();t=t.replace(/("id":"ri-residences"[^]*?"exp":)\{[^}]*\}/,'$1{"tit":true,"per":true,"fid":true}');r.fulfill({response:res,body:t})});
const h=await c2.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});h.on('pageerror',e=>er.push(e.message));await h.goto('https://soydueno.com/propiedad/ri-residences');await h.waitForTimeout(3500);
console.log('R sello simulado',await h.locator('.obv').count(),(await h.innerText('.zcs').catch(()=>'')).replace(/\n/g,' '));
await h.click('.obv').catch(e=>console.log('R x',e.message.slice(0,80)));await h.waitForTimeout(600);console.log('R hoja',(await h.innerText('#dg').catch(()=>'')).replace(/\n/g,' | '));await h.screenshot({path:'cap/ri3.png'});
await h.keyboard.press('Escape');await h.goto('https://soydueno.com/zonas/obras-nuevas');await h.waitForTimeout(3500);console.log('R seccion',await h.textContent('#lh'),'|',await h.evaluate(()=>!document.querySelector('#lhs')?.hidden),'| ruta',new URL(h.url()).pathname,'| fichas',(await h.innerText('#ls').catch(()=>'')).slice(0,120).replace(/\n/g,' '));await h.screenshot({path:'cap/ri4.png'});
console.log('R errores',er.join('|')||0);await b.close();
