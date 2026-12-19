import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForSelector('#ti');await q.waitForTimeout(1000);
for(let i=1;i<=6;i++){await q.evaluate(`(()=>{const t=document.querySelector('#ti');t.scrollTo({left:t.clientWidth*${i}})})()`);await q.waitForTimeout(500)}
await q.waitForTimeout(42000);
console.log('R ventana abierta: '+await q.evaluate("document.querySelector('#dg').open")+' foto '+await q.locator('#nu').innerText().catch(()=>'')+' errores '+JSON.stringify(E));await b.close();
