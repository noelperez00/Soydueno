import {chromium,devices} from 'playwright';
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/elevare');await g.waitForTimeout(4000);
const t=(await g.innerText('body'))+' '+(await g.evaluate(()=>[...document.querySelectorAll('meta,title,script[type="application/ld+json"]')].map(e=>e.content||e.textContent).join(' ')));
console.log('R desde',/Desde\s*US\$126,000/.test(t),'ver40',/Ver las 40 unidades/.test(t),'obra',/En construcción/.test(t),'plan',(t.match(/Plan de pagos[\s\S]{0,260}/)||[''])[0].replace(/\s+/g,' '));
console.log('R nombres',(t.match(/[EÉ]lite|Yanela|879-3333|Galiz|Uni[oó]n Corporativa|901-3333|Ingenier[ií]a/g)||[]).join(',')||'ninguno');
console.log('R rotas',await g.evaluate(()=>[...document.images].filter(i=>i.complete&&!i.naturalWidth).length),'errores',er.length);await b.close();
