import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/gardeno-a2');await q.waitForTimeout(3000);
const s=q.locator('#raf');await s.scrollIntoViewIfNeeded();await q.waitForTimeout(800);
await q.fill('#rF','1000');await q.waitForTimeout(1500);
console.log(`R ${nm}: ${(await q.locator('#rFR').innerText()).replace(/\n/g,' | ')} | cuota ${await q.locator('#cC').innerText()} | errores=${JSON.stringify(E)}`);
await s.screenshot({path:`cap/alq_${nm}.png`});await b.close()}
