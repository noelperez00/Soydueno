import {webkit,chromium,devices} from 'playwright';
import crypto from 'node:crypto';
const clave='Pr'+crypto.randomBytes(9).toString('hex'),correo='prueba.desarrollador@soydueno.com';
// 1) Página pública: beneficio en tarjeta y ficha (Safari y Chrome)
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
 const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
 await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);
 console.log(`R ${nm} tarjetas con beneficio: ${JSON.stringify(await q.evaluate(()=>[...document.querySelectorAll('.bnf')].map(x=>x.closest('article')?.querySelector('h3')?.textContent+': '+x.textContent)))}`);
 await q.goto('https://soydueno.com/propiedad/gardeno-a2');await q.waitForTimeout(3000);
 console.log(`R ${nm} ficha: ${(await q.locator('.bnx').innerText().catch(()=>'NO HAY')).replace(/\n/g,' | ')}`);await q.screenshot({path:`cap/bn_${nm}.png`});
 console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
// 2) Invitación real → crea la cuenta → entra a su página (Safari)
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/desarrollador/#inv.pruebaDevVivo0123456789abcdefghijklmnopqrstu');await q.waitForTimeout(2500);
await q.fill('#ic','111111');await q.fill('#iq',correo);await q.fill('#ik',clave);await q.click('#fi button');await q.waitForTimeout(2500);
console.log(`R codigo malo: ${await q.locator('#fi .err').innerText()}`);
await q.fill('#ic','246810');await q.click('#fi button');await q.waitForTimeout(6000);
console.log(`R tras invitacion: ${(await q.locator('main').innerText()).replace(/\n/g,' | ').slice(0,200)} | url=${q.url()}`);await q.screenshot({path:'cap/dev_inv.png'});
// 3) Inicio de sesión único: salir y entrar desde la página principal
await q.click('#sal');await q.waitForTimeout(2500);
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);
await q.evaluate(()=>{document.querySelector('.hin')?.click()});await q.waitForTimeout(1500);
if(!(await q.locator('#fin').count()))await q.evaluate(()=>{try{A.entrarB?A.entrarB():entrar('')}catch{}});await q.waitForTimeout(1200);
console.log(`R formulario de entrar: ${await q.locator('#fin').count()}`);
if(await q.locator('#fin').count()){await q.fill('#i-correo',correo);await q.fill('#fin input[type=password]',clave);await q.click('#fin button.p');await q.waitForTimeout(6000);console.log(`R tras iniciar sesion: url=${q.url()} | ${(await q.locator('main').innerText().catch(()=>'')).replace(/\n/g,' | ').slice(0,120)}`)}
console.log(`R errores=${JSON.stringify(E)}`);await b.close();
