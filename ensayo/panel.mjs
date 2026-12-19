import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage();
await q.goto('https://soydueno.com/propiedad/torre-zorzal-a2');await q.waitForTimeout(5000);
console.log('R '+JSON.stringify(await q.evaluate(()=>({cb:[...document.querySelectorAll('#cb')].map(e=>[e.hidden,e.offsetHeight,e.closest('[id]')?.id,e.parentElement?.id]),tbh:document.querySelectorAll('.tbh,.tbl').length,tbm:document.querySelectorAll('[data-a=tbM]').length,cT:[...document.querySelectorAll('#cT')].map(e=>[e.value,e.offsetHeight]),secs:[...document.querySelectorAll('main section,main h2')].map(e=>e.textContent.slice(0,30)).slice(0,20)}))));
await b.close();
