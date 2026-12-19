import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.screenshot({path:'cap/k.png'});
console.log('R h1 '+await q.locator('h1').innerText()+' | confianza '+await q.locator('.ktr').innerText()+' | pasos '+await q.locator('.psl li').count()+' | porque '+await q.locator('.pqc').count());
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForTimeout(3000);
console.log('R wa '+decodeURIComponent((await q.locator('a[data-wp]').first().getAttribute('href')).split('text=')[1]));
await q.locator('#mb [data-a=quiero]').click();await q.waitForTimeout(500);console.log('R dialogo '+(await q.locator('#dc').innerText()).replace(/\n/g,' | '));
console.log('R errores '+JSON.stringify(E));await b.close();
