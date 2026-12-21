import {chromium,devices} from 'playwright';
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await g.goto('https://soydueno.com/');await g.waitForTimeout(4000);
const L=await g.evaluate(()=>[...document.querySelectorAll('[data-sp]')].map(e=>e.dataset.sp+'='+e.textContent));
console.log('R',L.length,L.filter(x=>/elevare|framboyan|gurabo-paradise|siena|golden/.test(x)).join(' / '));
await b.close();
