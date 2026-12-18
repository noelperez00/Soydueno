import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const R=(...a)=>console.log('R '+a.join(' '));
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(800);
R('tarjeta:',(await q.locator('.hca .pc').first().innerText()).replace(/\n/g,' | ').slice(0,120));
await q.screenshot({path:'cap/pr_inicio.png'});
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForSelector('#ti');await q.waitForTimeout(1500);
R('ficha:',(await q.locator('.pr').first().innerText()),'barra:',(await q.locator('#mb').innerText()).replace(/\n/g,' | '));
const cal=await q.locator('#cal').count();R('calculadora',cal);
if(cal){await q.evaluate("document.querySelector('#cal').scrollIntoView({block:'center'})");await q.waitForTimeout(1500);R('cuota',await q.locator('#cC').innerText(),await q.locator('#cRD').innerText());await q.screenshot({path:'cap/pr_cal.png'})}
await q.evaluate("scrollTo(0,0)");await q.waitForTimeout(400);await q.screenshot({path:'cap/pr_ficha.png'});
R('errores',JSON.stringify(E));await b.close();
