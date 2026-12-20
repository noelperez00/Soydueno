import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(5000);
console.log('R equipo',await q.evaluate(()=>localStorage.getItem('sd-equipo')));await b.close();
