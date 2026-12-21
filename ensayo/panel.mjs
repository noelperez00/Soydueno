import {chromium as webkit,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await webkit.launch();const c=await b.newContext({...devices['iPhone 13']});const g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/');await g.waitForTimeout(3000);
await g.locator('[data-a="mapaT"]').first().click().catch(async()=>{await g.locator('[data-a="menu"]').click();await g.waitForTimeout(500);await g.locator('[data-a="mapaT"]:visible').first().click()});
await g.waitForTimeout(4000);
const est=()=>g.evaluate(()=>{const k=[...document.querySelectorAll('.mk')];const s=k[0]&&getComputedStyle(k[0]);return {n:k.length,tr:s?.transitionProperty,an:s?.animationName,q:k.filter(x=>x.classList.contains('mkq')).length}});
console.log('R al abrir',JSON.stringify(await est()));
// Mover el mapa y medir si el marcador sigue al mapa sin retraso
const box=await g.locator('#mpm').boundingBox();const mx=box.x+box.width/2,my=box.y+box.height/2;
const pos=()=>g.evaluate(()=>{const e=document.querySelector('.mk');const r=e.getBoundingClientRect();return [r.left,r.top]});
const p0=await pos();await g.mouse.move(mx,my);await g.mouse.down();await g.mouse.move(mx+60,my+40,{steps:6});const p1=await pos();await g.mouse.up();await g.waitForTimeout(400);const p2=await pos();
console.log('R arrastre',Math.round(p1[0]-p0[0]),Math.round(p1[1]-p0[1]),'final',Math.round(p2[0]-p0[0]),Math.round(p2[1]-p0[1]));
await g.mouse.wheel(0,-300);await g.waitForTimeout(1500);console.log('R tras acercar',JSON.stringify(await est()));
await g.screenshot({path:'cap/mapa.png'});console.log('R errores',er.join('|')||0);await b.close();
