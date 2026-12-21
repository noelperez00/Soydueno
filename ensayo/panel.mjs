import {chromium,devices} from 'playwright';
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
for(const id of ['siena','torre-zorzal-a2']){await g.goto('https://soydueno.com/propiedad/'+id);await g.waitForTimeout(3500);console.log('R',id,await g.locator('.rvd').first().innerText().catch(()=>'(sin línea)'))}
console.log('R errores',er.length);await b.close();
