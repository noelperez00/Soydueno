import {chromium,devices} from 'playwright';
import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});
const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
await pg.screenshot({path:'cap/n0.jpg',quality:60});await pg.evaluate(()=>window.scrollTo(0,700));await pg.waitForTimeout(500);await pg.screenshot({path:'cap/n1.jpg',quality:60});
const d=await b.newContext({viewport:{width:1440,height:900}});const pd=await d.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await pd.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pd.waitForTimeout(1500);await pd.screenshot({path:'cap/nd.jpg',quality:55});
console.log('R errores',err.length,err.slice(0,3).join(' / '));await b.close();
