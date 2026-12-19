import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[],M=[];q.on('pageerror',e=>E.push(String(e)));q.on('response',r=>{if(r.url().includes('torre-zorzal')&&r.status()>=400)M.push(r.status()+' '+r.url())});
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);
const cards=await q.evaluate(()=>[...document.querySelectorAll('h3')].map(h=>h.closest('article,a,div')?.innerText.replace(/\n+/g,' | ').slice(0,170)).filter(t=>/Zorzal/.test(t)));console.log(`R ${nm} portada: ${JSON.stringify(cards)}`);
await q.screenshot({path:`cap/zz_${nm}_home.png`,fullPage:false});
for(const id of ['torre-zorzal-b3','torre-zorzal-a2']){await q.goto('https://soydueno.com/propiedad/'+id);await q.waitForTimeout(3500);
 const t=await q.evaluate(()=>document.querySelector('main')?.innerText.replace(/\n+/g,' | ').slice(0,420));console.log(`R ${nm} ${id}: ${t}`);
 const fot=await q.evaluate(()=>[...document.querySelectorAll('#ti img,#ti video')].map(x=>[x.tagName,x.currentSrc||x.src||x.poster,x.naturalWidth||x.videoWidth||0]).slice(0,10));console.log(`R ${nm} ${id} medios: ${JSON.stringify(fot)}`);
 await q.screenshot({path:`cap/zz_${nm}_${id}.png`})}
const v=await fetch('https://soydueno.com/img/torre-zorzal/v2.mp4',{method:'HEAD'});console.log(`R video ${v.status} ${v.headers.get('content-type')} ${v.headers.get('content-length')}`);
console.log(`R ${nm} fallos=${JSON.stringify(M)} errores=${JSON.stringify(E)}`);await b.close()}
