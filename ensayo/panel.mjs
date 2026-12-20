import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/terreno-la-ensenada');await q.waitForTimeout(4500);
console.log('R contador',await q.locator('#nu').innerText(),'| videos',await q.locator('#ti video').count());
const v=q.locator('#ti video').first();await v.scrollIntoViewIfNeeded();
const ok=await q.evaluate(async()=>{const v=document.querySelector('#ti video');v.muted=true;try{await v.play();await new Promise(r=>setTimeout(r,1500));return 'reproduce '+v.currentTime.toFixed(1)+'s de '+v.duration.toFixed(1)}catch(e){return 'error '+e}});console.log('R video',ok);
for(const u of ['v1.mp4','v2.mp4','v1-p.jpg','2.jpg']){const r=await fetch('https://soydueno.com/img/la-ensenada/'+u,{method:'HEAD'});console.log('R',u,r.status,r.headers.get('content-type'),r.headers.get('content-length'))}
await q.locator('.ga').screenshot({path:'cap/ev.png'});console.log('R errores',JSON.stringify(E));await b.close();
