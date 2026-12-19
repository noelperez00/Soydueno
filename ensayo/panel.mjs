import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.evaluate("document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi'))");
console.log('R tarjeta '+(await q.locator('.hca .pc .t').first().innerText()).replace(/\n/g,' | '));
const y=await q.evaluate("document.querySelector('.hca .pc').getBoundingClientRect().top+scrollY-80");await q.evaluate(`scrollTo(0,${y})`);await q.waitForTimeout(500);await q.screenshot({path:'cap/s.png'});
console.log('R errores '+JSON.stringify(E));await b.close();
