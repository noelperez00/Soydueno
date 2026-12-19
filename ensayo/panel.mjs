import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/?cuota=1000');await q.waitForTimeout(2500);
let y=await q.evaluate("document.querySelector('.sim').getBoundingClientRect().top+scrollY-90");await q.evaluate(`scrollTo(0,${y})`);await q.waitForTimeout(400);await q.screenshot({path:'cap/l1.png'});
console.log('R sin coincidencias: '+(await q.locator('.cz').innerText()).replace(/\n/g,' | ').slice(0,300));
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForTimeout(3000);await q.locator('#cal').screenshot({path:'cap/l3.png'});
console.log('R cuota '+await q.locator('#cC').innerText()+' | bancos '+await q.locator('.cbr').count()+' | acciones '+await q.locator('.cgr').count());
console.log('R errores '+JSON.stringify(E));await b.close();
