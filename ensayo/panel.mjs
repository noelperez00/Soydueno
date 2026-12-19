import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/torre-zorzal-a2');await q.waitForTimeout(4000);
const e=q.locator('#cb');await e.scrollIntoViewIfNeeded();await q.waitForTimeout(800);
console.log(`R ${(await e.innerText()).replace(/\n/g,' | ').slice(0,400)}`);await e.screenshot({path:'cap/tb_vivo.png'});
await q.locator('.tbr').nth(0).tap();await q.waitForTimeout(800);console.log(`R tasa usada ${await q.inputValue('#cT')} cuota ${await q.locator('#cC').innerText()}`);await e.screenshot({path:'cap/tb_vivo2.png'});
console.log(`R errores=${JSON.stringify(E)}`);await b.close();
