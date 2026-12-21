import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await g.goto('https://soydueno.com/');await g.waitForTimeout(4000);
for(let y=0;y<20000;y+=700){await g.evaluate(y=>scrollTo(0,y),y);await g.waitForTimeout(120)}
const S=await g.evaluate(()=>[...document.querySelectorAll('#v section, #v .sx')].map(s=>{const h=s.querySelector('h2,h3')?.textContent?.trim()||s.className;const ids=[...s.querySelectorAll('a[href^="/propiedad/"],[data-a="ver"],[data-id]')].map(a=>(a.getAttribute('href')||'').replace('/propiedad/','')||a.dataset.id).filter(Boolean);return {h,n:[...new Set(ids)].length,ids:[...new Set(ids)].slice(0,12)}}).filter(x=>x.n));
for(const s of S)console.log('R',s.h,'·',s.n,'·',s.ids.join(','));
await b.close();
