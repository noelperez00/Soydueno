import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p}),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3500);await q.evaluate(()=>document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi')));
const z=q.locator('.zex');console.log('R seccion',await z.count(),(await z.locator('.gh').innerText()).replace(/\n/g,' '),'| tarjetas',await z.locator('.pc').count());
await z.scrollIntoViewIfNeeded();await q.waitForTimeout(800);await z.screenshot({path:'cap/z1.png'});
await z.locator('[data-a=exL]').click();await q.waitForTimeout(1500);console.log('R listado',q.url(),'|',await q.locator('#lh').innerText(),'|',await q.locator('.lsh .ms').innerText().catch(()=>'-'),'| etiquetas',JSON.stringify(await q.locator('#ls .et').allInnerTexts()));
await q.locator('.pv [data-p="Santiago"]').click();await q.waitForTimeout(1200);console.log('R todas',await q.locator('#ls .pc').count());
console.log('R errores',JSON.stringify(E));await b.close();
