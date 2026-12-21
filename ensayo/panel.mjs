import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/gurabo-paradise');await g.waitForTimeout(4000);
const t=(await g.innerText('body'))+' '+(await g.evaluate(()=>[...document.querySelectorAll('meta,title,script[type="application/ld+json"]')].map(e=>e.content||e.textContent).join(' ')));
console.log('R desde',/109,350/.test(t),'planos',/En planos/.test(t),'plan',(t.match(/Plan de pagos[\s\S]{0,300}/)||[''])[0].replace(/\s+/g,' ').slice(0,300));
console.log('R nombres',(t.match(/[EÉ]lite|Bret[oó]n|Jim[eé]nez|Fiduciaria Popular|Ingenier[ií]a/g)||[]).join(',')||'ninguno');
const malas=await g.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).length);console.log('R rotas',malas);
await g.screenshot({path:'cap/gp1.png'});await g.locator('text=Plan de pagos').first().scrollIntoViewIfNeeded().catch(()=>{});await g.waitForTimeout(600);await g.screenshot({path:'cap/gp2.png'});
await g.goto('https://soydueno.com/');await g.waitForTimeout(3000);console.log('R portada',(await g.innerText('body')).includes('Gurabo Paradise'));console.log('R errores',er.length);await b.close();
