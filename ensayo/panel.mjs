import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/murena-residences');await q.waitForTimeout(4000);await q.locator('.clr').scrollIntoViewIfNeeded();await q.evaluate(()=>scrollBy(0,150));await q.waitForTimeout(800);
console.log('R',(await q.locator('.clr').innerText()).replace(/\n/g,' | '),'|| barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '));
await q.screenshot({path:'cap/k3.png'});console.log('R errores',JSON.stringify(E));await b.close();
