import {chromium,devices} from 'playwright';
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/paseo-framboyan');await g.waitForTimeout(4000);
const t=(await g.innerText('body'))+' '+(await g.evaluate(()=>[...document.querySelectorAll('meta,title,script[type="application/ld+json"]')].map(e=>e.content||e.textContent).join(' ')));
console.log('R desde',/Desde\s*US\$93,000/.test(t),'revisada',/Disponibilidad revisada/.test(t),'obra',/En construcción/.test(t),'plan',(t.match(/Plan de pagos[\s\S]{0,260}/)||[''])[0].replace(/\s+/g,' '));
console.log('R nombres',(t.match(/[EÉ]lite|Yanela|879-3333|Tineo|Ingenier[ií]a/g)||[]).join(',')||'ninguno');
console.log('R unidades',(t.match(/Apartamentos disponibles[\s\S]{0,200}/)||[''])[0].replace(/\s+/g,' '));console.log('R rotas',await g.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).length),'errores',er.length);await b.close();
