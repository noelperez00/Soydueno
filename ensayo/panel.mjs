import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13'],hasTouch:true});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const y=await pg.evaluate(()=>document.querySelector('#hqk').getBoundingClientRect().top+scrollY-90);await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(600);
await pg.evaluate(()=>{window.__el=document.querySelector('#kI2')});
const bx=await pg.locator('#kI2').boundingBox();const cy=bx.y+bx.height/2;
await pg.mouse.move(bx.x+bx.width*0.07,cy);await pg.mouse.down();
const vals=[];for(let i=1;i<=20;i++){await pg.mouse.move(bx.x+bx.width*(0.07+i*0.03),cy);await pg.waitForTimeout(120);vals.push(await pg.evaluate(()=>[document.querySelector('#kI2')===window.__el,+document.querySelector('#kI2').value,document.querySelector('#kC').value]))}
await pg.mouse.up();await pg.waitForTimeout(800);
console.log('R mismo elemento siempre',vals.every(v=>v[0]),'cuota fija',[...new Set(vals.map(v=>v[2]))].join(','));
console.log('R valores',vals.map(v=>v[1]).join(' '));
console.log('R despues de soltar',await pg.evaluate(()=>[document.querySelector('#kI2')===window.__el,document.querySelector('#kI2').value,document.querySelector('#kMx').innerText,scrollY]));
await pg.click('.kmo button[data-x="RD"]');await pg.waitForTimeout(800);console.log('R pesos',await pg.evaluate(()=>[document.querySelector('#hqk').dataset.m,document.querySelector('#kV').innerText,document.querySelector('#kIV').innerText]));
console.log('R errores',err.length,err.join('/'));await b.close();
