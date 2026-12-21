import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/solar-punta-rucia');await g.waitForTimeout(4000);
const t=(await g.innerText('body'))+' '+(await g.content());
console.log('R precio',/994,220/.test(t),'m2',/5,681/.test(t),'ced',/054-|001-1|Pilarte|Quezada/.test(t));
console.log('R rotas',await g.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).length),'errores',er.length);
await g.screenshot({path:'cap/pr.png'});await b.close();
