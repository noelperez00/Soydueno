import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const t=async(n,f)=>{try{console.log(`R ${nm} ${n}: ${await f()}`)}catch(x){console.log(`R ${nm} ${n}: FALLA ${String(x).slice(0,100)}`)}};
await q.goto('https://soydueno.com/propiedad/torre-zorzal-a2');await q.waitForTimeout(3000);
for(let i=0;i<14;i++){await q.evaluate(()=>scrollBy(0,500));await q.waitForTimeout(350)}
await q.locator('#cb').scrollIntoViewIfNeeded({timeout:4000}).catch(()=>{});await q.waitForTimeout(2500);
await t('lista',async()=>(await q.locator('#cb').innerText({timeout:3000})).replace(/\n/g,' | ').slice(0,460));
await t('tasa',()=>q.locator('#cT').inputValue({timeout:3000}));
await t('chip',()=>q.locator('#fcu').innerText({timeout:3000}));
await q.locator('#cb').screenshot({path:`cap/mon_${nm}.png`,timeout:5000}).catch(()=>{});
const p=q.locator('[data-a=tbM]').nth(1);
await t('pesos',async()=>{await p.click({timeout:3000});await q.waitForTimeout(900);return (await q.locator('#cb').innerText()).replace(/\n/g,' | ').slice(0,330)+' | tasa '+await q.locator('#cT').inputValue()+' | fx '+JSON.stringify(await (await q.request.get('https://soydueno.com/api/tasa')).json())});
await q.locator('#cb').screenshot({path:`cap/mon_${nm}_p.png`,timeout:5000}).catch(()=>{});
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
