import {webkit,chromium,devices} from 'playwright';
const L='3CM3HQ2ZrcYZ2UuK1oLLOF5LR9WzWkxbDMQvFuHeTPQ',C1='delivered+sdprueba1@resend.dev',C2='delivered+sdprueba2@resend.dev',K1='Prueba-2026-sd',K2='Dueno-2026-sd';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const R=(...a)=>console.log('R '+a.join(' '));const T=s=>q.locator(s).innerText().catch(()=>'');
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(600);
// A. crear cuenta
await q.click('#cu');await q.click('#fin [data-a=nueva]');await q.fill('#a-nombre','prueba interna');await q.fill('#a-tel','809-555-0133');await q.fill('#a-correo',C1);await q.fill('#a-clave',K1);await q.check('#fa [name=ok]');await q.click('#fa button.p');
await q.waitForFunction(()=>document.querySelector('#dt')?.textContent==='Cuenta creada',null,{timeout:20000}).catch(()=>{});R('A registro:',await T('#dt'),'|',(await T('#dc')).slice(0,90));
await q.click('#dc .b.p').catch(()=>{});await q.locator('.gu').first().click();await q.waitForTimeout(2000);
await q.click('#cu');await q.waitForTimeout(400);R('A cuenta:',(await T('#dc')).replace(/\n/g,' | ').slice(0,200));
await q.click('[data-a=sale]');await q.waitForTimeout(500);R('A salir: icono',await q.evaluate("document.querySelector('#cu').className"),'guardadas',await q.evaluate("localStorage.getItem('sd-guardadas')"));
// B. contraseña mala y buena
await q.click('#cu');await q.fill('#i-correo',C1);await q.fill('#i-clave','mala-mala-1');await q.click('#fin button.p');await q.waitForTimeout(2500);R('B mala:',await T('#fin .er'));
await q.fill('#i-clave',K1);await q.click('#fin button.p');await q.waitForFunction(()=>document.querySelector('#dt')?.textContent==='Mi cuenta',null,{timeout:15000}).catch(()=>{});R('B buena:',(await T('#dc')).replace(/\n/g,' | ').slice(0,200));
await q.reload();await q.waitForSelector('.hx');await q.waitForTimeout(3000);R('B recarga: icono',await q.evaluate("document.querySelector('#cu').textContent"),'guardadas',await q.evaluate("localStorage.getItem('sd-guardadas')"));
await q.click('#cu');await q.waitForTimeout(300);await q.click('[data-a=sale]');
// C. correo repetido
await q.click('#cu');await q.click('#fin [data-a=nueva]');await q.fill('#a-nombre','Otra Persona');await q.fill('#a-tel','8095550134');await q.fill('#a-correo',C1);await q.fill('#a-clave','Otra-2026-sd');await q.check('#fa [name=ok]');await q.click('#fa button.p');await q.waitForTimeout(4000);R('C repetido:',await T('#fa .er'));
// D. olvido
await q.click('[data-a=x]');await q.click('#cu');await q.fill('#i-correo',C1);await q.click('#fin [data-a=olvido]');await q.click('#fol button.p');await q.waitForSelector('#fnc',{timeout:15000}).catch(()=>{});R('D olvido:',(await T('#dc')).slice(0,120).replace(/\n/g,' | '));
await q.screenshot({path:'cap/olvido.png'});
// E. propietario: invitación
const o=await c.newPage();o.on('pageerror',e=>E.push(String(e)));await o.goto('https://soydueno.com/propietario/#'+L+'.482913');await o.waitForSelector('#fq',{timeout:20000}).catch(()=>{});
R('E acceso:',await o.locator('#fq').count(),'correo',await o.inputValue('#qc').catch(()=>''));await o.screenshot({path:'cap/acceso.png'});
await o.fill('#qk',K2);await o.click('#fq button.pr');await o.waitForTimeout(5000);R('E siguió:',await o.locator('#fq').count(),(await o.locator('h1').first().innerText().catch(()=>'')).slice(0,60));await o.screenshot({path:'cap/acceso2.png'});
// F. propietario entra por el sitio
const s=await c.newPage();s.on('pageerror',e=>E.push(String(e)));await s.goto('https://soydueno.com/');await s.waitForSelector('.hx');await s.evaluate("localStorage.clear()");await s.reload();await s.waitForSelector('.hx');
await s.click('#cu');await s.fill('#i-correo',C2);await s.fill('#i-clave',K2);await s.click('#fin button.p');await s.waitForFunction(()=>document.querySelector('#dt')?.textContent==='Mi cuenta',null,{timeout:15000}).catch(()=>{});
R('F cuenta:',(await s.locator('#dc').innerText().catch(()=>'')).replace(/\n/g,' | ').slice(0,220));await s.screenshot({path:'cap/miscuenta.png'});
const a=s.locator('#dc .gl a').first();if(await a.count()){await a.click();await s.waitForTimeout(4000);R('F portal:',s.url().slice(0,60),'pide código',await s.locator('#fk').count(),'acceso',await s.locator('#fq').count())}
R('errores',JSON.stringify(E));await b.close();
