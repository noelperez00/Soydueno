import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/gurabo-paradise');await g.waitForTimeout(4000);const t=await g.innerText('body');
console.log('R desde',/Desde\s*US\$109,350/.test(t),'ver96',/Ver las 96 unidades/.test(t),'revisada(no debe)',/Disponibilidad revisada/.test(t));
await g.locator('.uns').first().scrollIntoViewIfNeeded();await g.waitForTimeout(500);await g.screenshot({path:'cap/gp3.png'});
await g.locator('[data-a="unM"]').first().click().catch(e=>console.log('R sin boton',e.message.slice(0,80)));await g.waitForTimeout(900);await g.screenshot({path:'cap/gp4.png'});
console.log('R errores',er.length,er.slice(0,2).join(' | '));await b.close();
