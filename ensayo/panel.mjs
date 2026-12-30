import {chromium} from 'playwright';const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const er=[];pg.on('pageerror',e=>er.push(e.message));
const r=await pg.goto('https://soydueno.com/propiedad/gato-plaza-gurabo',{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(5000);
const t=await pg.evaluate(()=>document.body.innerText);console.log('R',r.status(),t.includes('El Gato Plaza'),t.includes('700,000'),'video',!!(await pg.$('video')),'err',er.length);await b.close();
