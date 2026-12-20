import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p}),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3500);await q.evaluate(()=>document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi')));
for(const s of await q.locator('.zex .gh').allInnerTexts())console.log('R seccion',s.replace(/\n/g,' '));
console.log('R etiquetas',JSON.stringify([...new Set(await q.locator('.et').allInnerTexts())]));
await q.locator('[data-a=catL][data-x=crecimiento]').first().click();await q.waitForTimeout(1500);console.log('R listado crecimiento',await q.locator('#lh').innerText(),'|',await q.locator('#ls .pc').count());
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForTimeout(3000);console.log('R ficha chips',JSON.stringify(await q.locator('.zch').allInnerTexts()));await q.locator('.in').screenshot({path:'cap/c1.png'});
await q.locator('.zch').last().click();await q.waitForTimeout(1500);console.log('R chip abre',await q.locator('#lh').innerText(),'|',await q.locator('#ls .pc').count());
console.log('R errores',JSON.stringify(E));await b.close();
