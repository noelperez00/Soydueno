import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
await pg.click('.hxt button[data-x="v"]');await pg.waitForTimeout(500);await pg.screenshot({path:'cap/g1.jpg',quality:65});
await pg.click('[data-a="menu"]');await pg.waitForTimeout(600);await pg.screenshot({path:'cap/g2.jpg',quality:65});
await pg.click('#mn [data-a="vender"]');await pg.waitForTimeout(900);await pg.screenshot({path:'cap/g3.jpg',quality:65});
console.log('R errores',err.length,err.join('/'));await b.close();
