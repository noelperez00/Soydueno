import {webkit,chromium,devices} from 'playwright';
for(const [n,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,{viewport:{width:1280,height:900}}]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForSelector('.cbr');
await q.click('[data-a=verB]');await q.evaluate("document.querySelectorAll('.cbg').forEach(i=>i.loading='eager')");await q.waitForTimeout(2500);
const ok=await q.evaluate("[...document.querySelectorAll('.cbg')].filter(i=>i.complete&&i.naturalWidth>0).length");
await q.locator('#cb').screenshot({path:`cap/lg_${n}.png`});
console.log(`R ${n} logos ${ok}/${await q.locator('.cbg').count()} errores ${JSON.stringify(E)}`);await b.close()}
