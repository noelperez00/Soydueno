import {chromium,devices} from 'playwright';import fs from 'fs';
const b=await chromium.launch();fs.mkdirSync('cap',{recursive:true});const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const y=await pg.evaluate(()=>document.querySelector('#hqk').getBoundingClientRect().top+scrollY-90);await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(800);
const H=[];for(const v of [5000,30000,60000,102000,200000,400000]){await pg.evaluate(x=>{const r=document.querySelector('#kI2');r.value=x;r.dispatchEvent(new Event('input',{bubbles:true}))},v);await pg.waitForTimeout(900);H.push(await pg.evaluate(()=>[document.querySelector('#hqk').offsetHeight,scrollY,document.querySelector('#kMx').innerText]))}
console.log('R alturas',JSON.stringify(H));
await pg.screenshot({path:'cap/k.jpg',quality:65});
const c=await pg.evaluate(()=>{const a=document.querySelector('.pcl');return [a.offsetHeight,a.parentElement.offsetHeight]});console.log('R tarjeta',c);
console.log('R errores',err.length);await b.close();
