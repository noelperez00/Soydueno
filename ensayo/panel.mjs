import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const E=[];g.on('pageerror',e=>E.push(e.message));
await g.goto('https://soydueno.com/propiedad/apartamento-las-dianas');await g.waitForTimeout(6000);
const t=await g.evaluate(()=>document.body.innerText);
console.log('R ficha',[...new Set(t.match(/(RD|US)\$[\d,]+[^\n]{0,25}/g)||[])].slice(0,8).join(' | '),'alexandra',/alexandra|álvarez/i.test(t),'errores',E.length,E[0]||'');
await g.screenshot({path:'cap/dianas1.png'});await g.evaluate(()=>scrollBy(0,800));await g.waitForTimeout(800);await g.screenshot({path:'cap/dianas2.png'});
await b.close();
