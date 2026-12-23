import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];const c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.goto('https://soydueno.com/propiedad/penthouse-cerro-alto');await q.waitForTimeout(4000);
console.log('R titulo',await q.title());await q.screenshot({path:'cap/ca1.png'});
const t=await q.locator('#v').innerText();console.log('R texto',JSON.stringify(t.slice(0,900)));
await q.evaluate(()=>window.scrollBy(0,700));await q.waitForTimeout(600);await q.screenshot({path:'cap/ca2.png'});
const m=await q.evaluate(()=>[...document.images].filter(i=>i.src.includes('cerro-alto')&&i.complete&&!i.naturalWidth).length);console.log('R malas',m);
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
