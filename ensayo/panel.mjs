// Recorre la página como comprador en un iPhone: prueba cada botón y mide qué tan fácil es encontrar y pedir una propiedad.
import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const O='https://soydueno.com',b=await chromium.launch(),ctx=await b.newContext({...devices['iPhone 13'],locale:'es-DO',timezoneId:'America/Santo_Domingo'});
// Nada sale de verdad: ni solicitudes, ni señales, ni cuentas.
await ctx.route(O+'/api/**',r=>{const u=r.request().url();if(r.request().method()!=='GET'&&/solicitud|interes|evento|asistente/.test(u))return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'});return r.continue()});
await ctx.route('https://iupuqxexefuypcypdpil.supabase.co/**',r=>r.request().method()==='GET'||/\/auth\/v1\/(user|token\?grant_type=refresh)/.test(r.request().url())?r.continue():r.fulfill({status:200,contentType:'application/json',body:'{}'}));
const g=await ctx.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const errs=[];g.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n')[1]?.trim().slice(0,120)));
await g.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}window.__abre=[];window.open=u=>{window.__abre.push(String(u));return null};});
const firma=()=>g.evaluate(()=>{const d=document.querySelector('#dg'),v=document.querySelector('#v');return JSON.stringify({p:location.pathname+location.search,dl:d?.open?(document.querySelector('#dt')?.textContent+'|'+d.innerHTML.length):'',av:document.querySelector('#avi')?.textContent||'',v:v?.innerHTML.length,ab:window.__abre.length,sy:Math.round(scrollY/40),mn:document.querySelector('#mb')?.hidden,ex:document.querySelector('#vw')?.hidden===false,hdr:document.querySelector('header')?.innerHTML.length,bd:document.body.innerHTML.length,bc:document.body.className+document.documentElement.className,fs:document.fullscreenElement?1:0})});
const cierra=async()=>{for(let i=0;i<3;i++){if(!await g.evaluate(()=>document.querySelector('#dg')?.open||document.querySelector('#vw')?.hidden===false))break;await g.keyboard.press('Escape');await g.waitForTimeout(250);await g.evaluate(()=>{try{document.querySelector('#dg').close()}catch{}})}};
const vis=s=>g.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&!e.disabled&&!e.closest('[hidden]')}).map(e=>({a:e.dataset.a,id:e.dataset.id||e.dataset.u||'',x:e.dataset.x||'',t:(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,46)})),s);
const NO=new Set(['x','vwX']);const muertos=[],prob=new Set(),dlg={};let nshot=0;
const PAG=[['Portada','/'],['Lista','/propiedades'],['Ficha','/propiedad/siena'],['Ficha solar','/propiedad/solar-paseo-gurabo'],['Provincia','/propiedades/santiago'],['Sin ruta','/propiedades'],['Guías','/guias']];
const ir=async u=>{await cierra();await g.goto(O+u,{waitUntil:'domcontentloaded'});await g.waitForTimeout(2200)};
for(const [n,u] of PAG){await ir(u);await g.screenshot({path:`cap/p-${n.replace(/\s/g,'_')}.png`,fullPage:false});
 const L=(await vis('#v [data-a], header [data-a]')).filter(x=>!NO.has(x.a));console.log('R pagina',n,'botones',L.length);
 for(const it of L.slice(0,60)){const k=it.a+'|'+it.x+'|'+(['vwA','fot','cmp','fav'].includes(it.a)?'':it.id);if(prob.has(k))continue;prob.add(k);
  await ir(u);const sel=`[data-a="${it.a}"]${it.id?`[data-id="${it.id}"],[data-a="${it.a}"][data-u="${it.id}"]`:''}`;const el=g.locator(it.x?`[data-a="${it.a}"][data-x="${it.x}"]`:sel).first();if(!await el.count())continue;
  const f0=await firma(),ne=errs.length;try{await el.click({timeout:2500})}catch(e){muertos.push(`${n} → «${it.t}» (${it.a}): no se puede tocar`);continue}
  await g.waitForTimeout(800);const f1=await firma();if(f0===f1)muertos.push(`${n} → «${it.t}» (${it.a})`+(errs.length>ne?' ERROR '+errs.at(-1).slice(0,160):''));
  else{const o=JSON.parse(f1);if(o.dl){const dt=o.dl.split('|')[0];if(!dlg[dt]){dlg[dt]=1;await g.screenshot({path:`cap/d-${++nshot}.png`});
   const L2=(await vis('#dg [data-a]')).filter(x=>!NO.has(x.a));
   for(const i2 of L2.slice(0,20)){const k2='D|'+dt+'|'+i2.a+'|'+i2.x;if(prob.has(k2))continue;prob.add(k2);const e2=g.locator(`#dg [data-a="${i2.a}"]${i2.x?`[data-x="${i2.x}"]`:''}`).first();if(!await e2.count())continue;
    const a0=await firma(),n2=errs.length;try{await e2.click({timeout:2500})}catch{muertos.push(`${n} → ${dt} → «${i2.t}» (${i2.a}): no se puede tocar`);continue}
    await g.waitForTimeout(800);if(a0===await firma())muertos.push(`${n} → ${dt} → «${i2.t}» (${i2.a})`+(errs.length>n2?' ERROR '+errs.at(-1).slice(0,160):''));
    await ir(u);await el.click({timeout:2500}).catch(()=>{});await g.waitForTimeout(600)}}}}}}
console.log('R ventanas',Object.keys(dlg).join(' · '));console.log('R SIN ACCION',muertos.length);muertos.forEach(m=>console.log('R  -',m));
console.log('R errores',errs.length);[...new Set(errs)].slice(0,15).forEach(e=>console.log('R  !',e));
// Recorrido del comprador: cuántos toques hasta pedir información de un apartamento en Santiago.
await ir('/');const pasos=[];const t=async(d,f)=>{try{await f();pasos.push('BIEN '+d)}catch(e){pasos.push('MAL '+d+': '+String(e.message).split('\n')[0].slice(0,120))}};
await t('portada muestra buscador',async()=>{if(!await g.locator('#v input, #v select').count())throw new Error('sin buscador visible')});
await t('ver todas',async()=>{await g.evaluate(()=>document.querySelector('[data-a="todas"]').click());await g.waitForTimeout(1500);console.log('R resultados',await g.locator('#v [data-a="ver"], #v .cr, #v article').count(),new URL(g.url()).pathname)});
await g.screenshot({path:'cap/j-lista.png'});
await t('abrir la primera',async()=>{const c=g.locator('#v a[href^="/propiedad/"], #v [data-a="ver"]').first();await c.click({timeout:4000});await g.waitForTimeout(2000);console.log('R abrió',new URL(g.url()).pathname)});
await g.screenshot({path:'cap/j-ficha.png'});
await t('contacto visible en la ficha',async()=>{const w=await vis('[data-a*="wa"], [data-a="quiero"], a[href*="wa.me"], a[href*="whatsapp"]');console.log('R contacto',JSON.stringify(w.slice(0,4)));if(!w.length)throw new Error('sin botón de contacto')});
console.log('R recorrido');pasos.forEach(p=>console.log('R  ',p));
await b.close();
