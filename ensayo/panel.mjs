import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const E=[];g.on('pageerror',e=>E.push(e.message));
await g.goto('https://soydueno.com/propiedad/terreno-el-choco-sosua');await g.waitForTimeout(6000);
const v=await g.evaluate(async()=>{const r=await fetch('/img/el-choco/v1.mp4',{method:'HEAD'});return r.status+' '+r.headers.get('content-type')});
const t=await g.evaluate(()=>document.body.innerText);console.log('R ficha',/650 tareas/.test(t),'video',v,'errores',E.length,E[0]||'');
await g.screenshot({path:'cap/choco-final.png'});
await g.goto('https://soydueno.com/');await g.waitForTimeout(5000);
await g.evaluate(()=>{const h=[...document.querySelectorAll('h3,h2,b,strong,a')].find(e=>e.textContent.trim()==='650 tareas en El Choco, Sosúa');h?.scrollIntoView({block:'center'})});await g.waitForTimeout(1200);await g.screenshot({path:'cap/choco-home2.png'});
await b.close();
