import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/murena-residences');await q.waitForTimeout(4000);
await q.locator('.uns').scrollIntoViewIfNeeded();await q.evaluate(()=>scrollBy(0,120));await q.waitForTimeout(600);await q.screenshot({path:'cap/u1.png'});
console.log('R visibles',await q.locator('.un button:visible').count());
await q.locator('[data-a=unM]').click();await q.waitForTimeout(400);console.log('R tras ver',await q.locator('.un button:visible').count(),await q.locator('[data-a=unM]').innerText());
await q.locator('.un button').nth(2).click();await q.waitForTimeout(800);console.log('R barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '));
console.log('R errores',JSON.stringify(E));await b.close();
