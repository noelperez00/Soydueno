import {chromium} from 'playwright';const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const er=[];pg.on('pageerror',e=>er.push(e.message));
const r=await pg.goto('https://soydueno.com/propiedad/local-colinas-mall',{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(4000);
const t=await pg.evaluate(()=>document.body.innerText);console.log('R',r.status(),t.includes('Colinas Mall'),t.includes('165,000'),/Negociable/i.test(t),'err',er.length);
await pg.screenshot({path:'capturas/colinas.png'});await b.close();
