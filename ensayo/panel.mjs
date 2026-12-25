import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?cuota=900&inicial=m52000&plazo=20&v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
const r=await pg.evaluate(()=>[document.querySelector('h1')?.innerText,[...document.querySelectorAll('.pcl')].map(c=>(c.querySelector('h3,h2,b')?.innerText||'')+' | '+(c.querySelector('.ppr')?.innerText||'').replace(/\s+/g,' ')+' | '+(c.querySelector('.cuo2')?.innerText||'—').replace(/\s+/g,' '))]);
console.log('R',r[0]);r[1].forEach(x=>console.log('R',x));console.log('R errores',err.length);await b.close();
