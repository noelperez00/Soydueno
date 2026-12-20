import {webkit,chromium,devices} from 'playwright';
const cc=await fetch('https://soydueno.com/api/cerca?lat=19.428&lng=-70.741');console.log('R cerca El Valle',cc.status,(await cc.text()).slice(0,900));
const c2=await fetch('https://soydueno.com/api/cerca?lat=18.476&lng=-69.928');console.log('R cerca Riviera',c2.status,(await c2.text()).slice(0,700));
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);
console.log(`R ${nm} etiquetas: ${JSON.stringify(await q.locator('.et').allInnerTexts())}`);
await q.evaluate(()=>document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi')));
await q.locator('#todas>.gh').screenshot({path:`cap/gh_${nm}.png`});
await q.locator('#todas [data-a=cmpI]').click();await q.waitForTimeout(300);
const G=await q.locator('#ls .go').evaluateAll(a=>[...new Set(a.map(x=>x.dataset.id))].slice(0,3));for(const id of G){await q.locator(`#ls .go[data-id="${id}"]`).first().click({force:true});await q.waitForTimeout(250)}
console.log(`R ${nm} barra: ${(await q.locator('#sbar').innerText()).replace(/\n/g,' ')}`);
await q.locator('#sbar [data-a=selC]').click();await q.waitForTimeout(1500);console.log(`R ${nm} url ${q.url()}`);
console.log(`R ${nm} comparar: ${(await q.locator('.kzt').innerText()).replace(/\n/g,' | ').slice(0,900)}`);
await q.screenshot({path:`cap/cmp_${nm}.png`,fullPage:true});
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForTimeout(3000);
console.log(`R ${nm} vistas: ${await q.locator('.pop').count()?await q.locator('.pop').innerText():'NO'}`);
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(2000);await q.locator('#cer').scrollIntoViewIfNeeded().catch(()=>{});await q.waitForTimeout(8000);
console.log(`R ${nm} cerca ficha: ${await q.locator('#cer').count()?(await q.locator('#cer').innerText()).replace(/\n/g,' | '):'NO'}`);
if(await q.locator('#cer').count())await q.locator('#cer').screenshot({path:`cap/cer_${nm}.png`});
await q.goto('https://soydueno.com/propiedades/santiago');await q.waitForTimeout(2500);console.log(`R ${nm} lsh: ${(await q.locator('.lsh').innerText()).replace(/\n/g,' / ')}`);await q.locator('.lsh').screenshot({path:`cap/lsh_${nm}.png`});
await q.locator('.lsh [data-x=busca]').click();await q.waitForTimeout(500);console.log(`R ${nm} aviso: ${(await q.locator('#dg').innerText()).replace(/\n/g,' / ').slice(0,200)}`);
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
