import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
await pg.click('[data-a="menu"]');await pg.waitForTimeout(700);await pg.screenshot({path:'cap/mn.jpg',quality:65});
await pg.click('#mn [data-a="asesor"]');await pg.waitForTimeout(900);await pg.screenshot({path:'cap/as.jpg',quality:65});
const r=await pg.evaluate(()=>{const d=document.querySelector('dialog[open]');return d?d.outerHTML.slice(0,700):'none'});console.log('R '+r.replace(/\n/g,' '));
console.log('R errores',err.length);await b.close();
