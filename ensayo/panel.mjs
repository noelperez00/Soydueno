import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/terreno-la-ensenada');await q.waitForTimeout(4500);
console.log('R ficha',(await q.locator('.in').innerText()).replace(/\n/g,' | ').slice(0,700));
console.log('R cuota',await q.locator('#cC').innerText().catch(()=>'-'),'| barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '));
await q.screenshot({path:'cap/e1.png'});
await q.goto('https://soydueno.com/propiedades/puerto-plata');await q.waitForTimeout(3500);const k=q.locator('.pc:has(.go[data-id="terreno-la-ensenada"])');console.log('R tarjeta',(await k.innerText()).replace(/\n/g,' | '));await k.screenshot({path:'cap/e2.png'});
console.log('R errores',JSON.stringify(E));await b.close();
