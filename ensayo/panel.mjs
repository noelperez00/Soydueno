import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
for(const q of ['Cerro Alto','celeste','gurabo']){
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
await pg.click('#bq');await pg.keyboard.type(q,{delay:50});await pg.waitForTimeout(700);
const sug=await pg.evaluate(()=>[...document.querySelectorAll('[role=option]')].map(x=>x.textContent.trim()).slice(0,8));
if(q==='Cerro Alto')await pg.screenshot({path:'cap/sug.jpg',quality:65});
await pg.keyboard.press('Enter');await pg.waitForTimeout(1800);
const r=await pg.evaluate(()=>[location.pathname,document.querySelector('#lh')?.innerText||document.querySelector('h1')?.innerText,[...document.querySelectorAll('#ls .pcl h3, #ls .pcl .t>b, #ls .pcl h2')].map(x=>x.innerText).slice(0,8)]);
console.log('R '+q+' | sug '+JSON.stringify(sug)+' | '+JSON.stringify(r));}
console.log('R errores',err.length,err.join('/'));await b.close();
