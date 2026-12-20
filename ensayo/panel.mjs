import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c['newPage']();
await q.goto('https://soydueno.com/propiedad/vera-condos');await q.waitForTimeout(5000);
console.log('R sesion',await q.evaluate(()=>{try{return Object.keys(sessionStorage).concat(Object.keys(localStorage)).join(',')}catch{return ''}}));
await q.goto('https://soydueno.com/propiedad/vera-condos');await q.locator('[data-a=quiero]').first().click();await q.waitForTimeout(600);await q.locator('#dg [data-x=precal]').click();await q.waitForTimeout(600);
console.log('R formulario',(await q.locator('#dg').innerText()).replace(/\n/g,' | ').slice(0,300));await b.close();
