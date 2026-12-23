import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];
for(const [n,o] of [['m',{...devices['iPhone 13'],locale:'es-DO'}],['pc',{viewport:{width:1366,height:900},locale:'es-DO'}]]){
const c=await b.newContext(o),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.goto('https://soydueno.com/');await q.waitForTimeout(4000);
await q.evaluate(()=>{const r=document.querySelector('#hqk').getBoundingClientRect();window.scrollBy(0,r.top-80)});await q.waitForTimeout(900);await q.screenshot({path:`cap/kc_${n}.png`});
console.log('R',n,JSON.stringify(await q.evaluate(()=>[document.querySelector('#kMx').textContent,document.querySelector('#kD').textContent,document.querySelector('#kGo').textContent,document.querySelector('#kV').textContent,document.querySelector('#kIV').textContent])));
await q.evaluate(()=>{const i=document.querySelector('#kI2');i.value=60000;i.dispatchEvent(new Event('input',{bubbles:true}))});await q.locator('.kpz button').nth(3).click();await q.waitForTimeout(900);
console.log('R',n,'cambio',JSON.stringify(await q.evaluate(()=>[document.querySelector('#kMx').textContent,document.querySelector('#kD').textContent,document.querySelector('#kGo').textContent,document.querySelector('[data-cu]')?.textContent])));
await q.locator('#kGo').click();await q.waitForTimeout(2500);console.log('R',n,'url',q.url().replace('https://soydueno.com',''));
await c.close()}
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
