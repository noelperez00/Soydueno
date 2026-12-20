import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/residenza');await q.waitForTimeout(3500);
await q.locator('.un').scrollIntoViewIfNeeded();await q.waitForTimeout(500);await q.locator('.un button').nth(1).click();await q.waitForTimeout(800);
await q.locator('.un').scrollIntoViewIfNeeded();await q.waitForTimeout(500);await q.screenshot({path:'cap/r3.png'});
console.log('R barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '),'| errores',JSON.stringify(E));await b.close();
