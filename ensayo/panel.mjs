import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
for(const u of ['https://soydueno.com/','https://soydueno.com/propiedad/vivalty-luxury-tower']){
await pg.goto(u+'?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>{const out=[];document.querySelectorAll('main section, main > div > section, section').forEach(s=>{if(s.closest('section')!==s&&s.parentElement.closest('section'))return;const h=s.querySelector('h1,h2,h3');const t=s.innerText.replace(/\s+/g,' ').trim();out.push((h?h.innerText.trim():'(sin título)').slice(0,60)+' | '+t.length+' | '+t.slice(0,260))});return out});
console.log('R ====',u);r.forEach(x=>console.log('R',x));
console.log('R alto',await pg.evaluate(()=>document.body.scrollHeight));}
await b.close();
