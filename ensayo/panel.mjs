import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2000);
await pg.screenshot({path:'cap/h1.jpg',quality:65});
await pg.click('.hxt button[data-x="v"]');await pg.waitForTimeout(600);await pg.screenshot({path:'cap/h2.jpg',quality:65});
console.log('R errores',err.length);await b.close();
