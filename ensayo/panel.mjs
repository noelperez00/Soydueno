import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']});
async function caso(nom,fn){const q=await c.newPage();await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(800);await fn(q);await q.waitForSelector('#ti');await q.waitForTimeout(1200);
 await q.evaluate("scrollTo(0,400)");await q.waitForTimeout(300);console.log(`R ${nom}: ${await q.evaluate('scrollY')} sh=${await q.evaluate('document.documentElement.scrollHeight')}`);await q.close()}
await caso('tarjeta portada',async q=>{await q.locator('.hca .pc .go').first().click()});
await caso('push+back y tarjeta',async q=>{await q.evaluate("history.pushState({mapa:1},'',location.href)");await q.evaluate("history.back()");await q.waitForTimeout(500);await q.locator('.hca .pc .go').first().click()});
await caso('mapa Lista y tarjeta',async q=>{await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(3000);await q.locator('[data-a=mpX]').click();await q.waitForTimeout(500);await q.locator('.hca .pc .go').first().click()});
await caso('mapa tarjeta programada',async q=>{await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(3000);await q.evaluate("document.querySelector('.mk').click()");await q.waitForTimeout(300);await q.evaluate("document.querySelector('#mpc .mpt').click()")});
await caso('mapa sin cargar tarjeta',async q=>{await q.evaluate("MAPA.crea=()=>new Promise(()=>{})");await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(300);await q.evaluate("document.querySelector('#mpc').hidden=false;document.querySelector('#mpc').innerHTML='<button class=\"mpt\" data-a=\"mpV\" data-id=\"riviera-golf-playa-dorada\">x</button>'");await q.locator('#mpc .mpt').click()});
await b.close()
