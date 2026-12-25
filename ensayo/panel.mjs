import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const y=await pg.evaluate(()=>document.querySelector('#hqk').getBoundingClientRect().top+scrollY-90);await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(600);
await pg.screenshot({path:'cap/pl1.jpg',quality:65});
await pg.click('.kpd summary');await pg.waitForTimeout(400);await pg.screenshot({path:'cap/pl2.jpg',quality:65});
await pg.click('.kpz button[data-x="30"]');await pg.waitForTimeout(800);
console.log('R '+JSON.stringify(await pg.evaluate(()=>[document.querySelector('#kPzT').innerText,document.querySelector('.kpd').open,document.querySelector('#kMx').innerText,document.querySelector('#kD').innerText])));
console.log('R errores',err.length,err.join('/'));await b.close();
