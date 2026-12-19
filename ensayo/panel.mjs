import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,{viewport:{width:1280,height:900}}]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[],F=[],C=[];q.on('pageerror',e=>E.push(String(e)));q.on('console',m=>{if(m.type()==='error'||m.type()==='warning')C.push(m.text().slice(0,140))});q.on('requestfailed',r=>F.push(r.url().slice(0,90)+' '+r.failure()?.errorText));
const t0=Date.now();await q.goto('https://soydueno.com/');await q.waitForTimeout(2000);
await q.locator('[data-a=mapaT]:visible, [data-a=mapa]:visible').first().click({timeout:8000}).catch(e=>console.log('R sin boton '+e.message.slice(0,80)));
let lista=0;for(let i=0;i<40;i++){await q.waitForTimeout(250);if(await q.locator('#mp .maplibregl-canvas').count()){lista=1;break}}
const t1=Date.now()-t0;await q.waitForTimeout(3500);await q.screenshot({path:`cap/mp_${nm}.png`});
const info=await q.evaluate(()=>{const m=document.querySelector('#mp');return{mp:!!m,marcadores:document.querySelectorAll('#mp .mk').length,canvas:!!document.querySelector('#mp canvas'),alto:m?.getBoundingClientRect().height,tarjeta:!!document.querySelector('#mp .mpc,#mp [class*=card]'),scroll:scrollY,cuerpo:getComputedStyle(document.body).overflow}});
console.log(`R ${nm} abre=${lista} ms=${t1} ${JSON.stringify(info)}`);
const mk=q.locator('#mp .mk').first();if(await mk.count()){await mk.click();await q.waitForTimeout(1500);await q.screenshot({path:`cap/mp2_${nm}.png`});console.log(`R ${nm} tras tocar marcador: ${(await q.locator('#mp').innerText()).replace(/\n/g,' | ').slice(0,200)}`)}
console.log(`R ${nm} errores=${JSON.stringify(E)} consola=${JSON.stringify(C.slice(0,6))} fallidas=${JSON.stringify(F.slice(0,6))}`);await b.close()}
