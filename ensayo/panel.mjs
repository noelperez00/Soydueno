import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/residenza');await q.waitForTimeout(3500);
console.log('R barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '),'| asb visible',await q.locator('#asb').isVisible());
await q.locator('.tti').scrollIntoViewIfNeeded();await q.waitForTimeout(800);await q.screenshot({path:'cap/r1.png'});
await q.evaluate(()=>scrollBy(0,560));await q.waitForTimeout(600);await q.screenshot({path:'cap/r2.png'});
console.log('R errores',JSON.stringify(E));await b.close();
