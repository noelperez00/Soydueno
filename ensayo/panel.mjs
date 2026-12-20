import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedades/puerto-plata');await q.waitForTimeout(3500);
console.log('R tarjeta',await q.locator('.pvw').count()?await q.locator('.pvw').first().innerText():'NO');
await q.locator('.pc').first().screenshot({path:'cap/v1.png'});console.log('R errores',JSON.stringify(E));await b.close();
