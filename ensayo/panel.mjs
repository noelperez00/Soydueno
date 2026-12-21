import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await g.goto('https://soydueno.com/');await g.waitForTimeout(5000);
const k=await g.evaluate(()=>{const h=[...document.querySelectorAll('h3,h2,b,strong,a')].find(e=>e.textContent.trim()==='Solar en El Embrujo III');if(!h)return 'no';let e=h;for(let i=0;i<8&&e&&!/(US|RD)\$/.test(e.innerText);i++)e=e.parentElement;e?.scrollIntoView({block:'center'});return e?e.innerText.slice(0,200):'sin precio'});
console.log('R home',k.replace(/\n/g,' / '));await g.waitForTimeout(1200);await g.screenshot({path:'cap/emb-home2.png'});
await b.close();
