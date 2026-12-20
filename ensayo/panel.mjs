import {chromium} from 'playwright';const b=await chromium.launch();const g=await b.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
for(const id of ['solengo','siena']){await g.goto('https://soydueno.com/propiedad/'+id+'?v='+Date.now());await g.waitForTimeout(2500);const t=await g.evaluate(()=>document.body.innerText);console.log('R',id,(t.match(/(Lista para entrega[^\n]{0,40}|En construcción[^\n]{0,60})/)||['nada'])[0]);}
await b.close();
