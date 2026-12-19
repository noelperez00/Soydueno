import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,{viewport:{width:1280,height:900}}]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));const ev=[];q.on('response',r=>{if(r.url().includes('/api/evento'))ev.push(r.status())});
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);await q.screenshot({path:`cap/h_${nm}.png`});
console.log(`R ${nm} portada kV=${await q.locator('#kV').innerText()} boton=${await q.locator('#kGo').innerText()} kx=${await q.locator('.kx').innerText()}`);
console.log(`R ${nm} tarjeta ${(await q.locator('.hca .pc .t').first().innerText()).replace(/\n/g,' | ')}`);
await q.locator('#kC').evaluate(e=>{e.value='1600';e.dispatchEvent(new Event('input',{bubbles:true}))});
console.log(`R ${nm} 1600 -> ${await q.locator('#kGo').innerText()}`);
await q.click('#kGo');await q.waitForTimeout(1500);await q.screenshot({path:`cap/r_${nm}.png`});
console.log(`R ${nm} url ${q.url()} h1=${await q.locator('#lh').innerText()} tarjetas=${await q.locator('#ls .pc').count()}`);
await q.locator('select.sI').selectOption('30');await q.waitForTimeout(2000);
console.log(`R ${nm} inicial30 tarjetas=${await q.locator('#ls .pc').count()} cuota=${await q.locator('#ls [data-cu]').first().innerText().catch(()=>'-')}`);
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForTimeout(3000);
console.log(`R ${nm} ficha fcu=${await q.locator('#fcu').innerText()} cC=${await q.locator('#cC').innerText()}`);
const h=await q.locator('a[data-wp]').first().getAttribute('href');console.log(`R ${nm} wa=${decodeURIComponent(h.split('text=')[1])}`);
await q.locator('#rF').fill('1300');await q.waitForTimeout(1800);console.log(`R ${nm} alquiler ${(await q.locator('#rFR .rfd').innerText())}`);
await q.locator('#raf').screenshot({path:`cap/f_${nm}.png`});
await q.locator('.cgr[data-x=tabla]').click();await q.waitForTimeout(600);console.log(`R ${nm} dialogo=${await q.locator('#dt').innerText()}`);
console.log(`R ${nm} eventos=${JSON.stringify(ev)} errores=${JSON.stringify(E)}`);await b.close()}
