import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/terreno-la-ensenada-42811');await q.waitForTimeout(4500);
console.log('R ficha',(await q.locator('.in').innerText()).replace(/\n/g,' | ').slice(0,300));
console.log('R medios',await q.locator('#nu').innerText(),'| barra',(await q.locator('#mb').innerText()).replace(/\n/g,' / '));
const ok=await q.evaluate(async()=>{const v=document.querySelector('#ti video');if(!v)return 'sin video';v.muted=true;try{await v.play();await new Promise(r=>setTimeout(r,1200));return 'reproduce '+v.currentTime.toFixed(1)+' de '+v.duration.toFixed(1)}catch(e){return 'error '+e}});console.log('R video',ok);
await q.screenshot({path:'cap/t1.png'});
await q.goto('https://soydueno.com/propiedades/puerto-plata');await q.waitForTimeout(3500);const k=q.locator('.pc:has(.go[data-id="terreno-la-ensenada-42811"])');console.log('R tarjeta',(await k.innerText()).replace(/\n/g,' | '));await k.screenshot({path:'cap/t2.png'});
console.log('R errores',JSON.stringify(E));await b.close();
