import {webkit,devices} from 'playwright';
const C1='delivered+sdprueba1@resend.dev';const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage();
const R=(...a)=>console.log('R '+a.join(' '));const T=s=>q.locator(s).innerText().catch(()=>'');
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');
await q.click('#cu');await q.fill('#i-correo',C1);await q.fill('#i-clave','Prueba-2026-sd');await q.click('#fin button.p');await q.waitForTimeout(3000);R('vieja:',await T('#fin .er'));
await q.fill('#i-clave','Nueva-2026-sd');await q.click('#fin button.p');await q.waitForTimeout(3500);R('nueva:',await T('#dt'));await b.close();
