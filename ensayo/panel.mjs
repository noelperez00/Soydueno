import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
const t0=Date.now();await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'commit'});
await pg.waitForSelector('#waf',{state:'visible'});console.log('R waf visible ms',Date.now()-t0);
await pg.waitForLoadState('networkidle');console.log('R carga completa ms',Date.now()-t0, 'waf count',await pg.evaluate(()=>document.querySelectorAll('#waf').length), await pg.evaluate(()=>document.querySelector('#waf').href.slice(0,40)));
const y=await pg.evaluate(()=>{const e=[...document.querySelectorAll('h2')].find(h=>h.innerText.includes('Zonas en crecimiento'));return e.getBoundingClientRect().top+scrollY-100});await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(1500);await pg.screenshot({path:'cap/zc.jpg',quality:65});
console.log('R errores',err.length);await b.close();
