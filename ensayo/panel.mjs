import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForSelector('#cal');await q.waitForTimeout(2500);
await q.evaluate("document.querySelector('#cb').scrollIntoView({block:'center'})");await q.waitForTimeout(800);await q.screenshot({path:'cap/cb_vivo.png'});
console.log('R tasa '+await q.inputValue('#cT')+' cuota '+await q.locator('#cC').innerText()+' rd '+await q.locator('#cRD').innerText()+' filas '+await q.locator('.cbr').count()+' pie '+(await q.locator('.cbf').innerText()).replace(/\n/g,' | '));
console.log('R filas '+JSON.stringify((await q.locator('.cbr').allInnerTexts()).map(x=>x.replace(/\n/g,' '))));
console.log('R errores '+JSON.stringify(E));await b.close();
