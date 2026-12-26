import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
for(const q of ['Cerro Alto','celeste','cerro']){
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
const inp=await pg.$('#hqc input, .hxq input[type=search], .hxq input');await inp.click();await inp.type(q,{delay:60});await pg.waitForTimeout(800);
const sug=await pg.evaluate(()=>[...document.querySelectorAll('[role=option], .sgl li, .ac li, datalist option')].map(x=>x.textContent.trim()).slice(0,8));
await pg.screenshot({path:`cap/s_${q.replace(' ','_')}.jpg`,quality:60});
await pg.keyboard.press('Enter');await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>[location.pathname+location.search,document.querySelector('h1')?.innerText,[...document.querySelectorAll('.pcl h3,.pcl .t b, .pcl h2')].map(x=>x.innerText).slice(0,8)]);
console.log('R '+q+' | sug '+JSON.stringify(sug)+' | '+JSON.stringify(r));}
console.log('R errores',err.length,err.join('/'));await b.close();
