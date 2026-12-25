import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2000);await pg.screenshot({path:'cap/hd.jpg',quality:65});
await pg.evaluate(()=>scrollTo(0,document.body.scrollHeight));await pg.waitForTimeout(1500);await pg.screenshot({path:'cap/pie.jpg',quality:65});
console.log('R errores',err.length);await b.close();
