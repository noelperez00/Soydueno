import {webkit,chromium,devices} from 'playwright';
const SBU='https://iupuqxexefuypcypdpil.supabase.co',K='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
let cuerpo=null;await q.route('**/api/solicitud',async r=>{cuerpo=JSON.parse(r.request().postData());return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'})});
await q.goto('https://soydueno.com/?cuota=1600&inicial=20&plazo=20');await q.waitForTimeout(3000);
const bt_=q.locator('[data-a=lead][data-x=busca]').first();console.log(`R ${nm} boton guardar=${await bt_.count()}`);
if(await bt_.count()){await bt_.click();await q.waitForTimeout(600);await q.fill('#l-nombre','Prueba Visual');await q.fill('#l-tel','8090000000');await q.locator('#fld input[name=ok]').check();await q.locator('#fld button.p').click();await q.waitForTimeout(1500);
 console.log(`R ${nm} enviado alerta=${JSON.stringify(cuerpo?.alerta)} | dialogo=${(await q.locator('#dg h2,#dg h3').first().innerText().catch(()=>'-'))}`)}
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
// Permiso de la base: la clave pública puede guardar una alerta (la prueba se borra después).
const r=await fetch(SBU+'/rest/v1/rpc/guardar_cuota',{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({p_nombre:'Prueba Borrar',p_telefono:'8090000009',p_cuota:1600,p_inicial:20,p_inicial_monto:0,p_plazo:20,p_moneda:'USD',p_propiedad:'',p_autoriza:true})});
console.log(`R base guardar_cuota estado=${r.status} ${await r.text()}`);
const r2=await fetch(SBU+'/rest/v1/cuota_alertas?select=id',{headers:{apikey:K}});console.log(`R base lectura publica estado=${r2.status} ${await r2.text()}`);
