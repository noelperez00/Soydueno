import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.locator('footer').screenshot({path:'cap/pie.png'});
console.log('R boton '+await q.locator('#pw').innerText()+' | '+await q.locator('#pw').getAttribute('href'));console.log('R errores '+JSON.stringify(E));await b.close();
