import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(2500);await q.screenshot({path:'cap/f1.png'});
const bg=await q.evaluate("getComputedStyle(document.querySelector('.hxf')).backgroundImage.includes('riviera')");
await q.goto('https://soydueno.com/?cuota=1000');await q.waitForTimeout(2500);const bg2=await q.evaluate("document.querySelector('.po').getAttribute('style')||getComputedStyle(document.querySelector('.po')).backgroundImage.slice(0,40)");
console.log('R portada usa foto de Riviera: '+bg+' | resultados: '+bg2+' | errores '+JSON.stringify(E));await b.close();
