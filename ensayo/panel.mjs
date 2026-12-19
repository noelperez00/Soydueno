import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);
await q.evaluate(()=>document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi')));
await q.locator('#rA').scrollIntoViewIfNeeded();await q.waitForTimeout(600);await q.locator('#rA').tap();await q.waitForTimeout(500);
const pos=async()=>q.evaluate(()=>({campo:Math.round(document.querySelector('#rA').getBoundingClientRect().top),scroll:Math.round(scrollY),alto:document.body.scrollHeight,foco:document.activeElement?.id}));
console.log(`R ${nm} antes ${JSON.stringify(await pos())}`);let i=0;
for(const ch of '1500'){const t=Date.now();await q.keyboard.type(ch);await q.waitForTimeout(250);console.log(`R ${nm} tecla ${ch} ms=${Date.now()-t-250} ${JSON.stringify(await pos())}`);await q.screenshot({path:`cap/al_${nm}_${i++}.png`})}
await q.locator('#rA').blur();await q.waitForTimeout(800);console.log(`R ${nm} al salir ${JSON.stringify(await pos())}`);await q.screenshot({path:`cap/al_${nm}_fin.png`});
console.log(`R ${nm} resultado: ${(await q.locator('#rR').innerText()).replace(/\n/g,' | ').slice(0,260)}`);
const t=Date.now();await q.locator('#rR [data-a=raV]').tap();await q.waitForTimeout(1500);console.log(`R ${nm} boton ver -> ${q.url()} ${Date.now()-t}ms ${JSON.stringify(await pos().catch(()=>({})))}`);await q.screenshot({path:`cap/al_${nm}_ver.png`});
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
