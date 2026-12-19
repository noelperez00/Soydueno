import {webkit,chromium,devices} from 'playwright';
for(const u of ['/propiedad/el-valle-apartamento','/propiedad/el-valle-penthouse']){const h=await (await fetch('https://soydueno.com'+u)).text();console.log('R og '+u+' '+[...h.matchAll(/<meta property="(og:title|og:image)" content="([^"]*)"/g)].map(m=>m[2]).join(' || '))}
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3500);
console.log(`R ${nm} portada apto: ${await q.locator('[data-cu="el-valle-apartamento"]').first().innerText().catch(()=>'-')} | PH: ${await q.locator('[data-cu="el-valle-penthouse"]').first().innerText().catch(()=>'-')}`);
for(const id of ['el-valle-apartamento','el-valle-penthouse']){await q.goto('https://soydueno.com/propiedad/'+id);await q.waitForTimeout(3500);
console.log(`R ${nm} ${id}: ${await q.locator('h1').innerText()} | ${await q.locator('.in .zo').innerText()} | ${await q.locator('.in .pr').innerText()} | ${(await q.locator('.in .da').innerText()).replace(/\n/g,' ')} | ${await q.locator('#fcu').innerText()} | fotos ${await q.locator('#ti .ph').count()}`)}
await q.screenshot({path:`cap/ev_${nm}.png`});console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
