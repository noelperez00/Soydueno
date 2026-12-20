import {chromium} from 'playwright';const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/solar-paseo-gurabo');await g.waitForTimeout(3500);
console.log('R titulo',await g.title());console.log('R precio',(await g.locator('.pr').first().innerText()).replace(/\n/g,' '),'| cuota oculta',await g.locator('.fnb').count());
await g.screenshot({path:'cap/solar.png'});console.log('R errores',er.length);
await g.goto('https://soydueno.com/propiedades/santiago/gurabo');await g.waitForTimeout(3000);console.log('R sector gurabo',await g.locator('[data-a=ver][data-id]').count());await b.close();
