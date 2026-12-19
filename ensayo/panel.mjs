import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedades/santiago');await q.waitForTimeout(3500);
await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(6000);
console.log(`R ${nm} encabezado: ${await q.locator('#mpn').innerText()} | marcadores: ${(await q.locator('.mk').allInnerTexts()).map(x=>x.replace(/\n/g,' ')).join(' ; ')}`);
await q.screenshot({path:`cap/mapa_${nm}.png`});
const k=q.locator('.mk',{has:q.locator('.mkn')}).first();await k.click();await q.waitForTimeout(800);
console.log(`R ${nm} al tocar: ${(await q.locator('#mpc').innerText()).replace(/\n/g,' | ').slice(0,300)}`);
await q.screenshot({path:`cap/mapa2_${nm}.png`});
await q.locator('#mpc .mpt').nth(1).click();await q.waitForTimeout(3000);
console.log(`R ${nm} abre: ${q.url()} | ${await q.locator('h1').first().innerText()}`);
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
