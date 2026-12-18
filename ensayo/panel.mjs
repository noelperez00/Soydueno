import {chromium,webkit,devices} from 'playwright';import fs from 'fs';
const STUB=fs.readFileSync(new URL('./panel_stub2.html',import.meta.url),'utf8');
for (const [n,B,d] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,{viewport:{width:1280,height:860}}]]){
 const b=await B.launch(),c=await b.newContext({...d}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));q.on('console',m=>{if(m.type()==='error')E.push('consola: '+m.text().slice(0,160))});
 await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(800);
 const nb=await q.locator('[data-a=mapa]').count();await q.locator('[data-a=mapa]').first().click();
 await q.waitForSelector('#mpm canvas',{timeout:20000}).catch(()=>{});await q.waitForTimeout(4000);
 const mk=await q.locator('.mk').count();if(mk)await q.locator('.mk').first().click();await q.waitForTimeout(800);
 await q.screenshot({path:`cap/mapa_${n}.png`});
 const card=await q.locator('#mpc .mpt').count();
 await q.locator('#mpc .mpt').click();await q.waitForSelector('#ti');await q.waitForTimeout(800);const url=q.url();
 const u0=await q.evaluate("JSON.stringify({ubm:!!document.querySelector('#ubm'),y:scrollY,t:document.querySelector('#ubm')?.getBoundingClientRect().top})");
 await q.evaluate("document.querySelector('#ubm')?.scrollIntoView({block:'center'})");await q.waitForTimeout(800);await q.waitForSelector('#ubm canvas',{timeout:20000}).catch(()=>{});await q.waitForTimeout(3000);
 const u1=await q.evaluate("JSON.stringify({y:scrollY,cv:!!document.querySelector('#ubm canvas'),t:document.querySelector('#ubm')?.getBoundingClientRect().top})");
 await q.screenshot({path:`cap/ubic_${n}.png`});
 const cal=await q.locator('#cal').count();let cuo='',rd='';if(cal){await q.evaluate("document.querySelector('#cal').scrollIntoView({block:'center'})");await q.waitForTimeout(1200);await q.screenshot({path:`cap/cal_${n}.png`});cuo=await q.locator('#cC').innerText();rd=await q.locator('#cRD').innerText()}
 await q.goBack();await q.waitForTimeout(800);
 console.log(`R ${n}: botón ${nb}, marcadores ${mk}, tarjeta ${card}, ficha ${url.replace('https://soydueno.com','')}, ubic ${u0} ${u1}, calc ${cal} ${cuo} ${rd}, volvió ${q.url()}, errores ${JSON.stringify(E)}`);
 await b.close()}
// panel: elegir en el mapa
{const b=await chromium.launch(),q=await b.newPage({viewport:{width:390,height:844}}),E=[];q.on('pageerror',e=>E.push(String(e)));
 await q.route('https://soydueno.com/panel/prueba',r=>r.fulfill({body:STUB,contentType:'text/html'}));
 await q.goto('https://soydueno.com/panel/prueba');await q.waitForSelector('.hero');await q.evaluate("A.pNew()");await q.waitForTimeout(500);await q.fill('#pegM','Apartamento en Gurabo, Santiago, 3 habitaciones, 2 baños, 150 m², US$185,000. Propietario Rosa Núñez, 809-555-0133.');await q.waitForTimeout(800);await q.evaluate("A.pasoB()");await q.waitForTimeout(600);
 const hay=await q.locator('#ubT').count();
 await q.locator("[data-a=ubE]").click();await q.waitForSelector('.ubd .ubmm canvas',{timeout:20000}).catch(()=>{});await q.waitForTimeout(2500);
 await q.fill('.ubq input','Gurabo Santiago');await q.waitForTimeout(2500);const res=await q.locator('.ubl button').allInnerTexts();
 if(res.length)await q.locator('.ubl button').first().click();await q.waitForTimeout(1500);await q.waitForTimeout(3000);const cvs=await q.evaluate("JSON.stringify([...document.querySelectorAll('.ubd canvas')].map(c=>[c.width,c.height,c.clientWidth,c.clientHeight]).concat([document.querySelector('.ubmm')?.getBoundingClientRect().height,document.querySelector('.ubmp')?.getBoundingClientRect().height]))");console.log('R lienzo '+cvs);await q.screenshot({path:'cap/elige.png'});
 await q.click('.ubd [data-k=ok]');await q.waitForTimeout(500);const v=await q.inputValue('#ubT'),s=await q.locator('#ubS').innerText();
 await q.screenshot({path:'cap/form.png'});const api1=await q.evaluate("fetch('/api/mapa?u='+encodeURIComponent('https://evil.com/x')).then(r=>r.status)"),api2=await q.evaluate("fetch('/api/mapa?u='+encodeURIComponent('https://www.google.com/maps/place/X/@19.45,-70.69,17z')).then(r=>r.json())");
 console.log(`R panel: campo ${hay}, resultados ${JSON.stringify(res.slice(0,3))}, valor ${v}, ${s}, api ajena ${api1}, api google ${JSON.stringify(api2)}, errores ${JSON.stringify(E)}`);await b.close()}
