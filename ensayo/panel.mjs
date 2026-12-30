import {chromium} from 'playwright';
const r=await fetch('https://soydueno.com/api/pantallas?limite=5');const d=await r.json();
console.log('R api',r.status,r.headers.get('access-control-allow-origin'),d.total,JSON.stringify(d.propiedades.map(p=>[p.titulo,p.precioTexto,p.nueva])).slice(0,400));
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1920,height:1080}});const er=[];pg.on('pageerror',e=>er.push(e.message));
await pg.goto('https://soydueno.com/pantalla/',{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(6000);
console.log('R pagina',await pg.evaluate(()=>document.querySelector('.sl.on .ti')?.textContent),!!(await pg.$('.sl.on .qr svg')),'err',er.length);
await b.close();
