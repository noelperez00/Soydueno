import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/propiedad/penthouse-cerro-alto?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
const y=await pg.evaluate(()=>{const e=document.querySelector('#cal');return e?e.getBoundingClientRect().top+scrollY-120:0});console.log('R cer',y);
await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(800);await pg.screenshot({path:'cap/cal.jpg',quality:65});await pg.evaluate(()=>scrollBy(0,700));await pg.waitForTimeout(600);await pg.screenshot({path:'cap/cal2.jpg',quality:65});
console.log('R errores',err.length);await b.close();
