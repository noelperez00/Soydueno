import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,{viewport:{width:1280,height:900}}]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);
console.log(`R ${nm} title=${await q.title()} | h1=${await q.locator('h1').count()} | rango=${await q.getAttribute('#kC','min')}-${await q.getAttribute('#kC','max')} | kx=${await q.locator('.kx').innerText()}`);
const t=q.locator('.hca .pc').first();console.log(`R ${nm} tarjeta ${(await t.locator('.t').innerText()).replace(/\n/g,' | ')}`);
await t.locator('.cui').click();await q.waitForTimeout(300);console.log(`R ${nm} desglose ${(await t.locator('.cud').innerText()).replace(/\n/g,' | ')} | sigue en ${new URL(q.url()).pathname}`);
await t.scrollIntoViewIfNeeded();await t.screenshot({path:`cap/a_${nm}.png`});
await q.locator('#rA').fill('1300');await q.waitForTimeout(800);console.log(`R ${nm} alquiler ${(await q.locator('#rR .rfd').innerText())}`);
console.log(`R ${nm} vendedores ${(await q.locator('.vnh p').innerText())} | errores ${JSON.stringify(E)}`);await b.close()}
