import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.screenshot({path:'cap/h3.png'});
console.log('R h1 '+await q.locator('.hx h1').innerText()+' | kx '+await q.locator('.kx').innerText()+' | filas extra '+await q.locator('.hxtr,.hxo').count()+' | boton '+await q.locator('#kGo').innerText());
console.log('R errores '+JSON.stringify(E));await b.close();
