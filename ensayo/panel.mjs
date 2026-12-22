import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const E=[];g.on('pageerror',e=>E.push(e.message));
await g.goto('https://soydueno.com/propiedad/vivalty-luxury-tower');await g.waitForTimeout(6000);
const t=await g.evaluate(()=>document.body.innerText);
console.log('R ficha',[...new Set(t.match(/US\$[\d,]+[^\n]{0,14}/g)||[])].slice(0,8).join(' | '),'massiel',/massiel|MV Arq|valdez/i.test(t),'A-2',/A-2/.test(t),'errores',E.length,E[0]||'');
await g.screenshot({path:'cap/vivalty.png'});
await b.close();
