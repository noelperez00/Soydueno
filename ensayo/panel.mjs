import {webkit,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await webkit.launch();const c=await b.newContext({...devices['iPhone 13']});const g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
for(const id of ['terreno-la-ensenada','terreno-la-ensenada-42811']){await g.goto('https://soydueno.com/propiedad/'+id);await g.waitForTimeout(3000);
const m=g.locator('#ubm');await m.scrollIntoViewIfNeeded().catch(()=>{});await g.waitForTimeout(2500);
console.log('R',id,'mapa',await m.getAttribute('data-lat').catch(()=>null),await m.getAttribute('data-lng').catch(()=>null),'google',await g.locator('.ubg iframe').count());
await m.screenshot({path:'cap/'+id+'.png'}).catch(()=>{})}
await b.close();
