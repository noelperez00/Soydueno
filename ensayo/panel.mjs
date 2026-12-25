import {chromium,devices} from 'playwright';
import fs from 'fs';
const b=await chromium.launch();
fs.mkdirSync('cap',{recursive:true});
const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const H=await pg.evaluate(()=>document.body.scrollHeight);console.log('R alto home',H);
for(let y=0,i=0;y<H&&i<14;y+=844*1.0,i++){await pg.evaluate(v=>window.scrollTo(0,v),y);await pg.waitForTimeout(500);await pg.screenshot({path:`cap/m${String(i).padStart(2,'0')}.jpg`,quality:60});}
await pg.goto('https://soydueno.com/propiedad/vivalty-luxury-tower',{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const H2=await pg.evaluate(()=>document.body.scrollHeight);console.log('R alto ficha',H2);
for(let y=0,i=0;y<H2&&i<12;y+=844,i++){await pg.evaluate(v=>window.scrollTo(0,v),y);await pg.waitForTimeout(400);await pg.screenshot({path:`cap/f${String(i).padStart(2,'0')}.jpg`,quality:60});}
const d=await b.newContext({viewport:{width:1440,height:900}});const pd=await d.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await pd.goto('https://soydueno.com/',{waitUntil:'networkidle'});await pd.waitForTimeout(1500);
await pd.screenshot({path:'cap/d_home.jpg',fullPage:true,quality:50});
console.log('R errores',err.length,err.slice(0,3).join(' / '));
await b.close();
