import {chromium} from 'playwright';const b=await chromium.launch();const g=await b.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
const a=await (await g.request.get('https://soydueno.com/panel/app.js?v='+Date.now())).text();console.log('R panel INA',a.includes('INA.vigila()'),a.includes("INA.marca(1);await dentro"));
const p=await (await g.request.get('https://soydueno.com/propietario/?v='+Date.now())).text();console.log('R propietario 30 dias',p.includes("-t',n=Date.now()"));
const d=await (await g.request.get('https://soydueno.com/desarrollador/?v='+Date.now())).text();console.log('R desarrollador local',d.includes("signOut({scope:'local'})"));
await g.goto('https://soydueno.com/panel/');await g.waitForTimeout(3000);console.log('R panel entrada',await g.locator('#ent').count());
await b.close();
