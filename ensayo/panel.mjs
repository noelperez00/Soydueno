import {chromium} from 'playwright';const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const er=[];pg.on('pageerror',e=>er.push(e.message));
await pg.goto('https://soydueno.com/?x='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000});await pg.waitForTimeout(5000);
const h=await pg.evaluate(()=>{const c=[...document.querySelector('.hca')?.querySelectorAll('.pc')||[]].slice(0,4);return c.map(x=>Math.round(x.getBoundingClientRect().height)+':'+(x.querySelector('img')?.currentSrc||'').split('/').slice(-2).join('/'))});
console.log('R',JSON.stringify(h),'err',er.length);
const el=await pg.$('.hca');if(el){await el.scrollIntoViewIfNeeded();await pg.waitForTimeout(800);await el.screenshot({path:'capturas/hca.png'})}
await b.close();
