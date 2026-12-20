import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(3500);
console.log(`R ${nm} cerca: ${await q.locator('.cer').count()?(await q.locator('.cer').innerText()).replace(/\n/g,' | '):'NO'}`);
if(await q.locator('.cer').count()){await q.locator('.cer').scrollIntoViewIfNeeded();await q.waitForTimeout(500);await q.locator('.cer').screenshot({path:`cap/cer_${nm}.png`})}
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
