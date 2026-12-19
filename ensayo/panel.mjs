import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.evaluate("document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi'))");
console.log('R foto en propietarios: '+await q.locator('.vnp img').count()+' | '+(await q.locator('.vnp h2').innerText()));await q.locator('.vnp').screenshot({path:'cap/vnp.png'});
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForTimeout(2500);
console.log('R inicial '+await q.locator('#cIo').innerText());
await q.locator('#cI').evaluate(e=>{e.value='30';e.dispatchEvent(new Event('input',{bubbles:true}))});await q.waitForTimeout(400);
console.log('R inicial30 '+await q.locator('#cIo').innerText()+' cuota '+await q.locator('#cC').innerText());await q.locator('#cal .clf').screenshot({path:'cap/ini.png'});
console.log('R errores '+JSON.stringify(E));await b.close();
