import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.screenshot({path:'cap/m.png'});
const h=await q.content();console.log('R preaprobación en la página: '+/preaprobaci/i.test(h)+' | especialista: '+/especialista/i.test(h)+' | confianza '+await q.locator('.ktr').innerText()+' | errores '+JSON.stringify(E));await b.close();
