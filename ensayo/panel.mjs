import {chromium} from 'playwright';
for(const k of ['arnaldo','ariel']){const d=await (await fetch('https://soydueno.com/api/pantallas/'+k+'?limite=1')).json();console.log('R api',k,d.whatsapp,d.socio,d.propiedades?.[0]?.enlace);}
const b=await chromium.launch();
for(const u of ['https://soydueno.com/pantalla/arnaldo','https://soydueno.com/pantalla/ariel','https://soydueno.com/pantalla']){const pg=await b.newPage({viewport:{width:1920,height:1080}});const er=[];pg.on('pageerror',e=>er.push(e.message));
const r=await pg.goto(u,{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(6000);
console.log('R',u,r.status(),pg.url(),await pg.evaluate(()=>document.querySelector('.sl.on .w')?.innerText.replace(/\n/g,' | ')),!!(await pg.$('.sl.on .qr svg')),'err',er.length);await pg.close()}
await b.close();
