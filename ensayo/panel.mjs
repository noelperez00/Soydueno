import {chromium,webkit} from 'playwright';
for (const [n,B] of [['chromium',chromium],['webkit',webkit]]){const b=await B.launch(),q=await b.newPage({viewport:{width:390,height:844}}),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx',{timeout:15000});await q.waitForTimeout(1500);
const sw=await q.evaluate('document.documentElement.scrollWidth');await q.screenshot({path:`cap/po_${n}.png`});
console.log(n,'portada',await q.isVisible('.hx'),'ancho',sw,'errores',JSON.stringify(E));await b.close()}
