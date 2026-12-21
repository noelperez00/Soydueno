import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
const E=[];g.on('pageerror',e=>E.push(e.message));
await g.goto('https://soydueno.com/propiedad/solar-el-embrujo');await g.waitForTimeout(5000);
const t=await g.evaluate(()=>document.body.innerText);
const m=t.match(/RD\$[\d,]+[^\n]{0,20}/g)||[];console.log('R ficha',[...new Set(m)].slice(0,8).join(' | '));
console.log('R collado',/collado/i.test(t),'consultar',/Consultar precio/.test(t),'errores',E.length,E[0]||'');
await g.screenshot({path:'cap/embrujo1.png'});await g.evaluate(()=>scrollBy(0,700));await g.waitForTimeout(800);await g.screenshot({path:'cap/embrujo2.png'});
await g.goto('https://soydueno.com/propiedades/santiago');await g.waitForTimeout(5000);
const k=await g.evaluate(()=>{const a=[...document.querySelectorAll('a[href*="solar-el-embrujo"]')][0];const e=a?.closest('article,.card,li,div');return e?e.innerText.slice(0,200):'no'});console.log('R tarjeta',k.replace(/\n/g,' / '));
const h=await (await fetch('https://soydueno.com/propiedad/solar-el-embrujo',{headers:{'User-Agent':'WhatsApp/2.23.20.0'}})).text();
const ti=h.match(/<meta property="og:title" content="([^"]*)"/),im=h.match(/<meta property="og:image" content="([^"]*)"/);console.log('R og',ti?.[1],'|',im?.[1]);
if(im){const r=await fetch(im[1].replace(/&amp;/g,'&'));fs.writeFileSync('cap/embrujo-og.jpg',Buffer.from(await r.arrayBuffer()));console.log('R ogimg',r.status,r.headers.get('content-type'))}
await b.close();
