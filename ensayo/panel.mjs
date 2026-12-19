import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2000);await q.evaluate("entrar('')").catch(()=>{});await q.evaluate("document.querySelector('.hin')?.click()");await q.waitForTimeout(1500);
console.log('R formulario de entrada visible: '+await q.locator('#fin').count());
await q.goto('https://soydueno.com/panel/');await q.waitForTimeout(2500);console.log('R panel carga: '+(await q.locator('#ent').count())+' | errores '+JSON.stringify(E));await b.close();
