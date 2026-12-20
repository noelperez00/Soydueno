import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(4000);await q.locator('#cal').scrollIntoViewIfNeeded();await q.waitForTimeout(1500);
for(const t of ['DOP','COOP','USD']){await q.locator(`[data-a=tbM][data-u=${t}]`).click();await q.waitForTimeout(1500);
 const x=(await q.locator('#cal').innerText()).replace(/\n/g,' | ');const k=x.indexOf('Tasa anual');const inp=await q.evaluate(()=>[...document.querySelectorAll('#cal input')].map(e=>e.id+'='+e.value).join(' '));
 console.log('R',t,inp);for(let i=0;i<1100;i+=280)console.log('R',t,x.slice(k+i,k+i+280))}
await q.goto('https://soydueno.com/comparar/el-valle-apartamento~el-valle-penthouse~vera-condos');await q.waitForTimeout(3000);
const z=(await q.locator('.kzt').innerText()).replace(/\n/g,' | ');for(let i=0;i<z.length;i+=280)console.log('R cmp',z.slice(i,i+280));
console.log('R errores',JSON.stringify(E));await b.close();
