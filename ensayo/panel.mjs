import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/golden-tower');await g.waitForTimeout(4000);
const t=await g.innerText('body');console.log('R titulo',/Golden Tower/.test(t),'desde',/235,000/.test(t),'B7',/B7/.test(t),'265,000',/265,000/.test(t),'revisada',/Disponibilidad revisada/.test(t));
const malas=await g.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src));console.log('R imagenes rotas',malas.length,malas.slice(0,3).join(' '));
await g.screenshot({path:'cap/gt1.png'});await g.evaluate(()=>window.scrollBy(0,700));await g.waitForTimeout(800);await g.screenshot({path:'cap/gt2.png'});await g.evaluate(()=>window.scrollBy(0,800));await g.waitForTimeout(800);await g.screenshot({path:'cap/gt3.png'});
await g.goto('https://soydueno.com/');await g.waitForTimeout(3500);console.log('R en portada',(await g.innerText('body')).includes('Golden Tower'));
console.log('R errores',er.length,er.slice(0,2).join(' | '));await b.close();
