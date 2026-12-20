import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/murena-residences');await q.waitForTimeout(4500);
await q.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,150))}scrollTo(0,0)});await q.waitForTimeout(1500);
await q.screenshot({path:'cap/full.png',fullPage:true});console.log('R alto',await q.evaluate(()=>document.body.scrollHeight),'errores',JSON.stringify(E));await b.close();
