import {chromium,devices} from 'playwright';
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
let hay=[];for(const id of ['siena','ri-residences','murena-residences','residenza','vera-condos','solengo','golden-tower','gardeno-a2','torre-zorzal-a2']){await g.goto('https://soydueno.com/propiedad/'+id);await g.waitForTimeout(2500);const t=(await g.innerText('body'))+(await g.content());const m=t.match(/RIR|Ingenier[ií]a|Cabrera|RBF|Ziel|SSK|Miro Inv/gi);if(m)hay.push(id+':'+[...new Set(m)].join(','))}
console.log('R nombres encontrados',hay.length?hay.join(' | '):'ninguno');await b.close();
