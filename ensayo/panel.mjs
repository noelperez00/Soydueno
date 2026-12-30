import {chromium} from 'playwright';const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const er=[];pg.on('pageerror',e=>er.push(e.message));
const r=await pg.goto('https://soydueno.com/propiedad/casa-urb-fernandez',{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(5000);
const t=await pg.evaluate(()=>document.body.innerText);console.log('R',r.status(),t.includes('Urbanización Fernández'),t.includes('13,000,000'),/Negociable/i.test(t),t.includes('calle 2')||t.includes('casa 23'),'err',er.length);await b.close();
