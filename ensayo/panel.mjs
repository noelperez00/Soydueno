import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(4000);await q.locator('#cal').scrollIntoViewIfNeeded();await q.waitForTimeout(1200);
await q.screenshot({path:'cap/k1.png'});
await q.locator('[data-a=tbM][data-u=COOP]').click();await q.waitForTimeout(1500);
for(const t of await q.locator('#cb .tbr').allInnerTexts())console.log('R coop',t.replace(/\n/g,' | '));
await q.locator('#cb').scrollIntoViewIfNeeded();await q.waitForTimeout(500);await q.screenshot({path:'cap/k2.png'});
console.log('R barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '),'| errores',JSON.stringify(E));await b.close();
