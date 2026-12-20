import {chromium} from 'playwright';const b=await chromium.launch();const g=await b.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
const t=await (await g.request.get('https://soydueno.com/?v='+Date.now())).text();console.log('R codigo nuevo',t.includes("if(!R.length)return'';"));
await g.goto('https://soydueno.com/');await g.waitForTimeout(2500);console.log('R seccion opiniones',await g.locator('.rsn').count());await b.close();
