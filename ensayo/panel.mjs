import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const r=await q.goto('https://soydueno.com/');console.log('R cache '+r.headers()['cache-control']);await q.waitForTimeout(2500);
await q.locator('.hca .pc').first().scrollIntoViewIfNeeded();await q.waitForTimeout(600);await q.locator('.hca .pc').first().screenshot({path:'cap/t.png'});
console.log('R tarjeta '+(await q.locator('.hca .pc .t').first().innerText()).replace(/\n/g,' | '));console.log('R errores '+JSON.stringify(E));await b.close();
