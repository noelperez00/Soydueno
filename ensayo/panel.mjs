import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/panel/');await q.waitForTimeout(3000);
console.log('R panel carga, contactos en código: '+await q.evaluate(()=>typeof A!=='undefined'&&typeof A.dsrQ==='function'&&typeof A.dsT==='function')+' | errores='+JSON.stringify(E));await b.close();
