import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
for(const id of ['siena','murena-residences','solengo','residenza','vera-condos']){await g.goto('https://soydueno.com/propiedad/'+id);await g.waitForTimeout(3500);
 const r=await g.evaluate(()=>({t:document.querySelector('h1')?.textContent,pr:document.querySelector('.fpr,.pr,[class*=prec]')?.textContent?.trim().slice(0,40),un:document.querySelectorAll('[data-a="uni"]').length,img:[...document.querySelectorAll('#ti img')].slice(0,2).map(i=>i.naturalWidth),plan:!!document.querySelector('.ppg')}));
 console.log('R',id,JSON.stringify(r));await g.screenshot({path:'cap/'+id+'.png'})}
const h=await (await fetch('https://soydueno.com/sitemap.xml')).text();console.log('R sitemap',['siena','murena-residences','solengo','residenza','vera-condos'].map(x=>h.includes('/propiedad/'+x)).join(','));
console.log('R errores',er.join('|')||0);await b.close();
