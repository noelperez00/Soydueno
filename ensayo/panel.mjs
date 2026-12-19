import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
for(const id of ['gardeno-a2','el-valle-apartamento','torre-zorzal-a2','riviera-golf-playa-dorada']){await q.goto('https://soydueno.com/propiedad/'+id);await q.waitForTimeout(2500);
 const s=q.locator('.ubi');const n=await s.count();if(!n){console.log(`R ${nm} ${id}: sin bloque`);continue}
 await s.scrollIntoViewIfNeeded();await q.waitForTimeout(4500);
 console.log(`R ${nm} ${id}: ${decodeURIComponent((await q.locator('.ubi iframe').getAttribute('src')).split('q=')[1].split('&')[0])} | ${(await s.innerText()).replace(/\n/g,' / ')}`);
 if(id==='gardeno-a2')await s.screenshot({path:`cap/map_${nm}.png`})}
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
