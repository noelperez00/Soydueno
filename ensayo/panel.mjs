import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await pg.goto('https://soydueno.com/propiedad/ri-residences?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
console.log('R '+await pg.evaluate(()=>document.querySelector('.pop')?.innerText||'NO SALE'));await b.close();
