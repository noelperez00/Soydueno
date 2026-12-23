import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];
for(const [n,o] of [['m',{...devices['iPhone 13'],locale:'es-DO'}],['pc',{viewport:{width:1366,height:900},locale:'es-DO'}]]){
const c=await b.newContext(o),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.goto('https://soydueno.com/');await q.waitForTimeout(4000);await q.screenshot({path:`cap/kd1_${n}.png`});
await q.locator('.hxk').click();await q.waitForTimeout(1500);await q.screenshot({path:`cap/kd2_${n}.png`});
console.log('R',n,await q.evaluate(()=>[document.querySelector('#calcula').getBoundingClientRect().top|0,document.querySelector('#kMx').textContent,document.querySelector('#hqc').hidden]));
await c.close()}
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
