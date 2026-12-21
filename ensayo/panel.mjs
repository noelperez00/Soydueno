import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedades/santiago');await g.waitForTimeout(3000);
const st=()=>g.evaluate(()=>({fi:getComputedStyle(document.querySelector('.fi')).display,btn:document.querySelector('.fbt')?.innerText.trim(),n:document.querySelectorAll('#ls a[href^="/propiedad/"]').length,top:Math.round(document.querySelector('#ls a[href^="/propiedad/"]')?.getBoundingClientRect().top||0)}));
console.log('R inicial',JSON.stringify(await st()));await g.screenshot({path:'cap/f1.png'});
await g.click('.fbt');await g.waitForTimeout(400);console.log('R abierto',JSON.stringify(await st()));
const tipos=await g.evaluate(()=>[...document.querySelectorAll('#bt option')].map(o=>o.value).filter(Boolean));await g.selectOption('#bt',tipos[0]);await g.waitForTimeout(800);console.log('R filtro',tipos[0],JSON.stringify(await st()));await g.screenshot({path:'cap/f2.png'});
await g.click('.fbt');await g.waitForTimeout(300);console.log('R con filtro y cerrado',JSON.stringify(await st()));
console.log('R errores',er.join('|')||0);await b.close();
