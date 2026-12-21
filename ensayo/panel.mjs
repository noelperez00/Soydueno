import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/solar-punta-rucia');await g.waitForTimeout(4500);
const t=await g.innerText('body');
console.log('R titulo',/Solar frente a Punta Rucia Lodge/.test(t),'zona',/La zona en cifras/.test(t),'tiles',await g.locator('.zdg > div').count());
const z=g.locator('.zdt').first();await z.scrollIntoViewIfNeeded();await g.waitForTimeout(500);await g.screenshot({path:'cap/zd1.png'});
await g.locator('.zdt .tip').first().click();await g.waitForTimeout(400);console.log('R tip visible',await g.locator('.zdt .tpx').isVisible());
await g.goto('https://soydueno.com/propiedad/siena');await g.waitForTimeout(3000);console.log('R siena sin seccion',await g.locator('.zdt').count()===0);
console.log('R errores',er.length,er.slice(0,2).join(' | '));await b.close();
