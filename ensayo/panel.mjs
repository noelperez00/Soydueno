import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const E=[];q.on('pageerror',e=>E.push(e.message));
await q.route('https://soydueno.com/panel/',async r=>{const res=await r.fetch();let h=await res.text();h=h.replace("{\nconst $=s=>document.querySelector","{\nwindow.__T={S:()=>S,get F(){return F}};const $=s=>document.querySelector");await r.fulfill({response:res,body:h})});
await q.goto('https://soydueno.com/panel/');await q.waitForTimeout(4000);
await q.evaluate(()=>{const S=__T.S();S.settings={main:{legal:'Prueba',rnc:'1',dom:'x',rep:'Prueba',abogado:'x'}};S.properties={pp:{title:'Propiedad de prueba',price:100000,dev:'Juan Pérez 809-555-1234',comm:5}};__T.F.alta('pp')});
await q.waitForTimeout(1000);console.log('R alta',JSON.stringify(await q.locator('#dlg').innerText()).slice(0,500));await q.screenshot({path:'cap/alta.png'});
await q.evaluate(()=>__T.F.contrato('pp'));await q.waitForTimeout(1000);console.log('R contrato',JSON.stringify(await q.locator('#dlg').innerText()).slice(0,500));await q.screenshot({path:'cap/contrato.png'});
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
