import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await q.route('https://soydueno.com/panel/',async r=>{const res=await r.fetch();let h=await res.text();h=h.replace("\n}\ndocument.addEventListener('change',async e=>{if(e.target.id!=='pEnt')","\nwindow.__T={setI:o=>{__T.setI(o},A};\n}\ndocument.addEventListener('change',async e=>{if(e.target.id!=='pEnt')");console.log('R inyectado',h.includes('__T'));await r.fulfill({response:res,body:h})});
await q.goto('https://soydueno.com/panel/');await q.waitForTimeout(4000);
const errs=[];q.on('pageerror',e=>errs.push(e.message));
await q.evaluate(()=>{const ah=new Date(Date.now()-3*36e5).toISOString(),ay=new Date(Date.now()-30*36e5).toISOString();
SD.yo={id:'x',nombre:'Prueba',rol:'dueno'};
__T.setI({a:{sesion:'s1',clase:'WhatsApp',propiedad:'Vivalty Luxury Tower',propiedad_id:'vivalty-luxury-tower',ciudad:'Santiago',origen:'Instagram',creado:ah},
b:{sesion:'s2',clase:'Propiedad',propiedad:'Golden Tower',propiedad_id:'golden-tower',ciudad:'Santiago',origen:'Directo',creado:ah},
c:{sesion:'s3',clase:'Propiedad',propiedad:'Golden Tower',propiedad_id:'golden-tower',ciudad:'Moca',origen:'Directo',creado:ay},
d:{sesion:'s4',clase:'Propiedad',propiedad:'Solar El Embrujo III',propiedad_id:'solar-el-embrujo',ciudad:'',origen:'Google',creado:ay}});
SD.sb.rpc=async()=>({data:{leads:[]}});});
await q.evaluate(()=>__T.A.intL('', '7'));await q.waitForTimeout(1500);
console.log('R textos',JSON.stringify(await q.locator('#dlg').innerText()).slice(0,900));
await q.screenshot({path:'cap/int1.png'});
console.log('R errores',errs.length,errs.join(' | '));
await b.close();
