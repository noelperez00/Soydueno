import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const f=()=>pg.evaluate(()=>{const c=document.querySelector('#kC'),i=document.querySelector('#kI2');return [c.min,c.max,c.value,c.style.getPropertyValue('--p'),i.min,i.max,i.value,document.querySelector('#kV').innerText]});
console.log('R inicio',JSON.stringify(await f()));
await pg.evaluate(()=>{const r=document.querySelector('#kI2');r.value=400000;r.dispatchEvent(new Event('input',{bubbles:true}))});await pg.waitForTimeout(800);
console.log('R tras inicial',JSON.stringify(await f()));
for(const v of [5000,60000,150000]){await pg.evaluate(x=>{const r=document.querySelector('#kI2');r.value=x;r.dispatchEvent(new Event('input',{bubbles:true}))},v);await pg.waitForTimeout(800);console.log('R inicial',v,JSON.stringify(await f()),await pg.evaluate(()=>[document.querySelector('#hqk').offsetHeight,scrollY,document.querySelector('#kMx').innerText]))}
await b.close();
