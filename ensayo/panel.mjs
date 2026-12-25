import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2000);
const y=await pg.evaluate(()=>{const e=document.querySelector('#ra');return e.getBoundingClientRect().top+scrollY-110});await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(1200);
await pg.fill('#rA','800');await pg.waitForTimeout(1200);await pg.screenshot({path:'cap/ra.jpg',quality:65});
console.log('R res',await pg.evaluate(()=>document.querySelector('#rR')?.innerText.replace(/\s+/g,' ').slice(0,200)));
console.log('R errores',err.length);await b.close();
