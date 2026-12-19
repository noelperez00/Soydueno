import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(3000);
for(let i=0;i<14;i++){await q.evaluate(()=>scrollBy(0,500));await q.waitForTimeout(300)}
await q.locator('#cal').scrollIntoViewIfNeeded();await q.waitForTimeout(2500);
console.log(`R ${nm} pestañas: ${(await q.locator('.tbm').innerText()).replace(/\n/g,' ')}`);
await q.locator('[data-a=tbM][data-u=COOP]').click();await q.waitForTimeout(1500);
console.log(`R ${nm} coop: ${(await q.locator('#cb').innerText()).replace(/\n/g,' | ').slice(0,300)} | calc ${await q.inputValue('#cT')} ${await q.locator('#cC').innerText()} ${await q.locator('#cRD').innerText()}`);
await q.locator('#cb').screenshot({path:`cap/coop_${nm}.png`});
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
