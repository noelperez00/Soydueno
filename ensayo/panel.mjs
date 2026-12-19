import {webkit,chromium,devices} from 'playwright';
const LL='pruebaSoloVisual0123456789abcdefghijklmnopq';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
for(const est of ['Alta','Enviado','Firmado']){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.route('**/functions/v1/propietario',async r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST'}});
 const H={'access-control-allow-origin':'*','content-type':'application/json'};
 const base={estado:est,cuenta:false,correoCuenta:'',propietario:'Juan Pérez',tipo:'Exclusiva compartida',dias:90,comision:5,empresa:{legal:'Soy Dueño',whatsapp:'18098576995',rep:'X'},ficha:{tipo:'Casa',precio:150000,provincia:'Santiago',ciudad:'Santiago de los Caballeros',sector:'Gurabo',fotos:[]}};
 if(est==='Enviado')Object.assign(base,{numero:'SD-1',id:'p1',precio:150000,propiedad:{titulo:'Casa en Gurabo',zona:'Gurabo'},texto:'Contrato',huella:'h',datos:{},firmantes:[],firmas:[],foto:''});
 return r.fulfill({status:200,headers:H,body:JSON.stringify(base)})});
await q.goto('https://soydueno.com/propietario/#'+LL);await q.waitForTimeout(3000);
console.log(`R ${nm} ${est} -> ${(await q.locator('h1').first().innerText().catch(()=>'-')).replace(/\n/g,' ')} | errores=${E.length}`);await b.close()}}
