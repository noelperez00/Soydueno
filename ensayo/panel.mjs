import {webkit,devices} from 'playwright';
const C1='delivered+sdprueba1@resend.dev';const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const R=(...a)=>console.log('R '+a.join(' '));const T=s=>q.locator(s).innerText().catch(()=>'');
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');
await q.click('#cu');await q.fill('#i-correo',C1);await q.click('#fin [data-a=olvido]');await q.evaluate("document.querySelector('#fol')") ;
// ir directo a la pantalla del código sin pedir otro
await q.evaluate(`(()=>{const f=document.querySelector('#fol');f.dataset.k='x';})()`).catch(()=>{});
await q.click('[data-a=x]');
// abre la pantalla del código llamando al mismo formulario
await q.click('#cu');await q.fill('#i-correo',C1);await q.click('#fin [data-a=olvido]');
await q.route('**/functions/v1/propietario',async r=>{const d=JSON.parse(r.request().postData()||'{}');if(d.accion==='olvido')return r.fulfill({json:{ok:true}});return r.continue()});
await q.click('#fol button.p');await q.waitForSelector('#fnc');
await q.fill('#n-codigo','000000');await q.fill('#n-clave','Nueva-2026-sd');await q.click('#fnc button.p');await q.waitForTimeout(3000);R('código malo:',await T('#fnc .er'));
await q.fill('#n-codigo','139901');await q.click('#fnc button.p');await q.waitForTimeout(5000);R('código bueno:',await T('#dt'),'|',(await T('#dc')).slice(0,60));
await q.click('[data-a=cuenta]').catch(()=>{});await q.waitForTimeout(500);await q.click('[data-a=sale]').catch(()=>{});
await q.click('#cu');await q.fill('#i-correo',C1);await q.fill('#i-clave','Prueba-2026-sd');await q.click('#fin button.p');await q.waitForTimeout(2500);R('vieja:',await T('#fin .er'));
await q.fill('#i-clave','Nueva-2026-sd');await q.click('#fin button.p');await q.waitForTimeout(3000);R('nueva:',await T('#dt'));
R('errores',JSON.stringify(E));await b.close();
