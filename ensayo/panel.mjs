import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?cuota=900&inicial=m52000&plazo=20&v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
await pg.screenshot({path:'cap/r0.jpg',quality:65});
console.log('R antes',await pg.evaluate(()=>document.querySelectorAll('.pcl').length));
await pg.click('.sbr');await pg.waitForTimeout(2000);
console.log('R despues',await pg.evaluate(()=>[document.querySelectorAll('.pcl').length,location.pathname,document.querySelector('h1')?.innerText]));
await pg.screenshot({path:'cap/r1.jpg',quality:65});
console.log('R errores',err.length,err.join('/'));await b.close();
