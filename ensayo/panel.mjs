import {webkit,chromium,devices} from 'playwright';
for(const u of ['/propiedad/torre-zorzal-a2','/seleccion/torre-zorzal-a2~gardeno-a2~torre-zorzal-b3']){const r=await fetch('https://soydueno.com'+u,{headers:{'User-Agent':'WhatsApp/2.23.20.0'}});const h=await r.text();console.log('R '+r.status+' '+u+' '+[...h.matchAll(/<meta (?:property|name)="(og:title|og:description|og:image|robots)" content="([^"]*)"/g)].map(m=>m[1]+'='+m[2]).join(' || '));
 const im=h.match(/og:image" content="([^"]*)"/)?.[1];if(im){const x=await fetch(im);console.log('R imagen '+x.status+' '+x.headers.get('content-type')+' '+(await x.arrayBuffer()).byteLength+' bytes')}}
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/gardeno-a2');await q.waitForTimeout(3500);
await q.locator('.ga .shb').click();await q.waitForTimeout(1000);
console.log(`R ${nm} hoja: ${(await q.locator('.cpm').innerText()).replace(/\n/g,' / ')}`);
await q.locator('#dg').screenshot({path:`cap/cmp_${nm}.png`});
await q.goto('https://soydueno.com/seleccion/torre-zorzal-a2~gardeno-a2');await q.waitForTimeout(3000);
console.log(`R ${nm} seleccion: ${(await q.locator('.slh').innerText()).replace(/\n/g,' / ')} | tarjetas ${await q.locator('#v .pc').count()} | errores=${JSON.stringify(E)}`);
await q.screenshot({path:`cap/sel_${nm}.png`});await b.close()}
