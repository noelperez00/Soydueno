import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];
for(const [n,o] of [['m',{...devices['iPhone 13'],locale:'es-DO'}],['pc',{viewport:{width:1366,height:900},locale:'es-DO'}]]){
const c=await b.newContext(o),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.goto('https://soydueno.com/');await q.waitForTimeout(4000);
await q.evaluate(()=>{const r=document.querySelector('.pcl').getBoundingClientRect();window.scrollBy(0,r.top-90)});await q.waitForTimeout(800);await q.screenshot({path:`cap/ct_${n}.png`});
console.log('R',n,'tarjetas',await q.locator('.pcl').count());
await q.goto('https://soydueno.com/feria');await q.waitForTimeout(3500);await q.evaluate(()=>{const r=document.querySelector('#tk').getBoundingClientRect();window.scrollBy(0,r.top-200)});await q.waitForTimeout(4500);await q.screenshot({path:`cap/fk_${n}.png`});
console.log('R',n,'feria scroll',await q.evaluate(()=>document.querySelector('#tk').scrollLeft));
await c.close()}
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
