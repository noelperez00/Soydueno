import {chromium} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({viewport:{width:1600,height:900},locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await g.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});
await g.goto('https://soydueno.com/');await g.waitForTimeout(5000);await g.mouse.wheel(0,700);await g.waitForTimeout(2000);await g.screenshot({path:'cap/pc1.png'});
await g.goto('https://soydueno.com/propiedad/vivalty-luxury-tower');await g.waitForTimeout(5000);await g.screenshot({path:'cap/pc2.png'});
await g.goto('https://soydueno.com/propiedad/terreno-el-choco-sosua');await g.waitForTimeout(5000);await g.screenshot({path:'cap/pc3.png'});
console.log('R ok');await b.close();
