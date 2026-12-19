import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3500);
console.log(`R ${nm} portada A2: ${await q.locator('[data-cu="torre-zorzal-a2"]').first().innerText().catch(()=>'-')} | Gardeno: ${await q.locator('[data-cu="gardeno-a2"]').first().innerText().catch(()=>'-')}`);
await q.goto('https://soydueno.com/propiedad/torre-zorzal-a2');await q.waitForTimeout(4000);
const e=q.locator('#cb');await e.scrollIntoViewIfNeeded();await q.waitForTimeout(800);
console.log(`R ${nm} ficha: ${(await e.innerText()).replace(/\n/g,' | ').slice(0,420)} | tasa ${await q.inputValue('#cT')} | arriba ${await q.locator('#fcu').innerText()}`);
await e.screenshot({path:`cap/mon_${nm}.png`});
await q.locator('[data-a=tbM][data-u=DOP]').tap?.().catch(()=>q.locator('[data-a=tbM][data-u=DOP]').click());await q.waitForTimeout(800);
console.log(`R ${nm} pesos: ${(await e.innerText()).replace(/\n/g,' | ').slice(0,200)} | tasa ${await q.inputValue('#cT')}`);
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
