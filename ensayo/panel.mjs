import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];const c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.addInitScript(()=>{localStorage.setItem('sd-equipo','1')});
await q.goto('https://soydueno.com/propiedad/penthouse-cerro-alto');await q.waitForTimeout(3500);
await q.evaluate(()=>{document.addEventListener('click',e=>{if(e.target.closest('a[href*="wa.me/"]'))e.preventDefault()});const a=document.querySelector('a[href*="wa.me/"]');a.click();const r0=Date.now.bind(Date);Date.now=()=>r0()+8000;document.dispatchEvent(new Event('visibilitychange'))});
await q.waitForTimeout(1200);await q.screenshot({path:'cap/rw.png'});
console.log('R dialogo',await q.locator('#dg[open] #frw').count(),await q.locator('#dt').innerText(), 'propiedad:',await q.locator('#frw').getAttribute('data-p'));
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
