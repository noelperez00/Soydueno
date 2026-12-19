import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedad/gardeno-a2');await q.waitForTimeout(3000);
for(let i=0;i<14;i++){await q.evaluate(()=>scrollBy(0,500));await q.waitForTimeout(300)}
await q.locator('#cal').scrollIntoViewIfNeeded();await q.waitForTimeout(2500);
const g=async()=>[await q.inputValue('#cT'),...await Promise.all(['#cC','#cRD','#cK','#cN','#cFx'].map(x=>q.locator(x).innerText()))].join(' | ');
console.log(`R ${nm} dólares: ${await g()}`);
await q.locator('[data-a=tbM]').nth(1).click();await q.waitForTimeout(1500);
console.log(`R ${nm} pesos: ${await g()} | ${await q.locator('.tbr small').first().innerText()}`);
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
