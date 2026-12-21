import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const E=[];g.on('pageerror',e=>E.push(e.message));
await g.goto('https://soydueno.com/');await g.waitForTimeout(5000);
const k=await g.evaluate(()=>{const h=[...document.querySelectorAll('h3,h2,b,strong,a')].find(e=>e.textContent.trim()==='650 tareas en El Choco, Sosúa');if(!h)return 'no';let e=h;for(let i=0;i<8&&e&&!/(US|RD)\$/.test(e.innerText);i++)e=e.parentElement;e?.scrollIntoView({block:'center'});return e?e.innerText.slice(0,200):'sin precio'});
console.log('R home',k.replace(/\n/g,' / '));await g.waitForTimeout(1200);await g.screenshot({path:'cap/choco-home.png'});
await g.goto('https://soydueno.com/propiedad/terreno-el-choco-sosua');await g.waitForTimeout(5000);
const t=await g.evaluate(()=>document.body.innerText);console.log('R ficha',[...new Set(t.match(/RD\$[\d,]+[^\n]{0,12}/g)||[])].join(' | '),'collado',/collado/i.test(t),'cifras',/zona en cifras/i.test(t),'errores',E.length,E[0]||'');
await g.screenshot({path:'cap/choco-ficha.png'});await g.evaluate(()=>{const s=[...document.querySelectorAll('section,h2,h3')].find(e=>/zona en cifras/i.test(e.textContent));s?.scrollIntoView({block:'start'})});await g.waitForTimeout(800);await g.screenshot({path:'cap/choco-cifras.png'});
const h=await (await fetch('https://soydueno.com/propiedad/terreno-el-choco-sosua',{headers:{'User-Agent':'WhatsApp/2.23.20.0'}})).text();const im=h.match(/<meta property="og:image" content="([^"]*)"/);console.log('R og',h.match(/<meta property="og:title" content="([^"]*)"/)?.[1]);
if(im){const r=await fetch(im[1].replace(/&amp;/g,'&'));fs.writeFileSync('cap/choco-og.jpg',Buffer.from(await r.arrayBuffer()));console.log('R ogimg',r.status)}
await b.close();
