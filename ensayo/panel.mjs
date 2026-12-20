import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p}),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3500);
console.log('R asistente',await q.locator('#asb').count(),'| whatsapp flotante',await q.locator('#waf').isVisible(),await q.locator('#waf').getAttribute('href'));
await q.screenshot({path:'cap/w1.png'});
await q.goto('https://soydueno.com/propiedad/vera-condos');await q.waitForTimeout(3000);console.log('R ficha: flotante visible',await q.locator('#waf').isVisible(),'| fila asistente',await q.locator('.cgr[data-x=asis]').count());
await q.goto('https://soydueno.com/panel/');await q.waitForTimeout(3000);console.log('R panel salir',await q.locator('.sal').count());await q.screenshot({path:'cap/w2.png'});
console.log('R errores',JSON.stringify(E));await b.close();
