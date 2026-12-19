import {webkit,chromium,devices} from 'playwright';
const LL='pruebaSoloVisual0123456789abcdefghijklmnopq';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[],pedidos=[];q.on('pageerror',e=>E.push(String(e)));
await q.route('**/functions/v1/propietario',async r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'POST'}});
 const d=JSON.parse(r.request().postData()||'{}');pedidos.push(d.accion);const H={'access-control-allow-origin':'*','content-type':'application/json'};
 if(d.accion==='llamar'){await new Promise(z=>setTimeout(z,600));return r.fulfill({status:200,headers:H,body:JSON.stringify({ok:true,tel:'1234'})})}
 return r.fulfill({status:200,headers:H,body:JSON.stringify({estado:'Alta',cuenta:true,correoCuenta:'juan@ejemplo.com',propietario:'Juan Pérez',tipo:'Exclusiva compartida',dias:90,comision:5,empresa:{legal:'Soy Dueño',whatsapp:'18098576995'},ficha:{tipo:'Casa',precio:150000,provincia:'Santiago',ciudad:'Santiago de los Caballeros',sector:'Gurabo',fotos:[]}})})});
await q.goto('https://soydueno.com/propietario/#'+LL);await q.waitForTimeout(3000);
const n=await q.locator('[data-llamar]').count();console.log(`R ${nm} botones llamar=${n} | titulo=${(await q.locator('h1').first().innerText().catch(()=>'-'))}`);
await q.screenshot({path:`cap/ll_${nm}_0.png`,fullPage:false});
if(n){const bb=await q.locator('[data-llamar]').boundingBox();console.log(`R ${nm} boton alto=${Math.round(bb.height)} y=${Math.round(bb.y)} texto=${await q.locator('[data-llamar]').innerText()}`);
 await q.locator('[data-llamar]').tap();await q.waitForTimeout(200);console.log(`R ${nm} mientras: ${await q.locator('[data-llamar]').innerText()}`);await q.waitForTimeout(1200);
 console.log(`R ${nm} despues: ${await q.locator('[data-llamar]').innerText()} | deshabilitado=${await q.locator('[data-llamar]').isDisabled()}`);await q.screenshot({path:`cap/ll_${nm}_1.png`})}
console.log(`R ${nm} pedidos=${pedidos.join(',')} errores=${JSON.stringify(E)}`);await b.close()}
