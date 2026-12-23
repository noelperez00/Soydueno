import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];
for(const [n,o] of [['m',{...devices['iPhone 13'],locale:'es-DO'}],['pc',{viewport:{width:1366,height:900},locale:'es-DO'}]]){
const c=await b.newContext(o),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3500);
const el=q.locator('.cib').first();console.log('R',n,'inicio cib',await q.locator('.cib').count());
await el.scrollIntoViewIfNeeded();await q.evaluate(()=>window.scrollBy(0,-120));await q.waitForTimeout(500);await q.screenshot({path:`cap/cib_${n}.png`});
console.log('R',n,'href',(await el.locator('a').getAttribute('href')||'').slice(0,120));
await q.goto('https://soydueno.com/propiedad/vivalty-luxury-tower');await q.waitForTimeout(3500);
const f=q.locator('.cib');console.log('R',n,'ficha cib',await f.count());
if(await f.count()){await f.first().scrollIntoViewIfNeeded();await q.evaluate(()=>window.scrollBy(0,-120));await q.waitForTimeout(500);await q.screenshot({path:`cap/cibf_${n}.png`});}
await c.close()}
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
