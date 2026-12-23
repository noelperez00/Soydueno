import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const E=[];const c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});q.on('pageerror',e=>E.push(e.message));
await q.goto('https://soydueno.com/feria');await q.waitForTimeout(4000);
await q.evaluate(()=>{const r=document.querySelector('#tk').getBoundingClientRect();window.scrollBy(0,r.top-200)});await q.waitForTimeout(2500);await q.screenshot({path:'cap/fe1.png'});
console.log('R info',JSON.stringify(await q.evaluate(()=>{const a=[...document.querySelectorAll('#tk .tc')].slice(0,3).map(x=>{const i=x.querySelector('img'),r=x.getBoundingClientRect(),cs=getComputedStyle(x);return {w:r.width,h:r.height,op:cs.opacity,img:i&&[i.complete,i.naturalWidth,i.getBoundingClientRect().height,getComputedStyle(i).opacity],p:getComputedStyle(x.querySelector('p')).display}});return a})));
await q.goto('https://soydueno.com/feria');await q.waitForTimeout(3000);await q.evaluate(()=>window.scrollTo(0,document.body.scrollHeight*0.45));await q.waitForTimeout(1500);await q.screenshot({path:'cap/fe2.png'});
console.log('R errores',E.length,E.join('|').slice(0,300));await b.close();
