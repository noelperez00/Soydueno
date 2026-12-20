import {webkit,chromium,devices} from 'playwright';
for(const [nm,bt,o] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){
const b=await bt.launch(),c=await b.newContext(o),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);
await q.locator('#asb').click();await q.waitForTimeout(600);
await q.locator('#ask button').nth(1).click();await q.waitForSelector('.asg.a >> nth=1',{timeout:30000}).catch(()=>{});await q.waitForTimeout(800);
console.log(`R ${nm} cuota<1000: ${(await q.locator('#asm').innerText()).split('\n').slice(4).join(' / ').slice(0,600)}`);
await q.fill('#ast','¿Me garantizan el préstamo?');await q.press('#ast','Enter');await q.waitForSelector('.asg.a >> nth=2',{timeout:30000}).catch(()=>{});
console.log(`R ${nm} garantía: ${(await q.locator('.asg.a').last().innerText()).replace(/\n/g,' / ')}`);
await q.screenshot({path:`cap/asis_${nm}.png`});
await q.goto('https://soydueno.com/propiedad/el-valle-apartamento');await q.waitForTimeout(3000);
await q.locator('#asb').click();await q.waitForTimeout(500);await q.locator('#ask button').nth(1).click();await q.waitForSelector('.asg.a >> nth=1',{timeout:30000}).catch(()=>{});
console.log(`R ${nm} ficha inicial: ${(await q.locator('.asg.a').last().innerText()).replace(/\n/g,' / ')}`);
console.log(`R ${nm} errores=${JSON.stringify(E)}`);await b.close()}
