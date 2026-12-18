import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage();
const st="JSON.stringify({y:scrollY,cls:document.documentElement.className,bo:getComputedStyle(document.body).overflow,ho:getComputedStyle(document.documentElement).overflow,sh:document.documentElement.scrollHeight,mp:document.querySelector('#mp')?.hidden,st:history.state})";
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(800);
await q.evaluate("scrollTo(0,300)");await q.waitForTimeout(300);console.log('R inicio '+await q.evaluate(st));
// A: ficha directa sin mapa
await q.goto('https://soydueno.com/propiedad/riviera-golf-playa-dorada');await q.waitForSelector('#ti');await q.waitForTimeout(1500);
await q.evaluate("scrollTo(0,500)");await q.waitForTimeout(400);console.log('R ficha directa '+await q.evaluate(st));
await q.evaluate("document.querySelector('#ubm').scrollIntoView({block:'center'})");await q.waitForTimeout(600);console.log('R ficha directa siv '+await q.evaluate(st));
await q.mouse.wheel(0,300);await q.waitForTimeout(600);console.log('R ficha rueda '+await q.evaluate(st));
// B: desde el mapa
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(800);await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(4000);await q.locator('.mk').first().click();await q.waitForTimeout(500);
await q.locator('#mpc .mpt').click();await q.waitForSelector('#ti');await q.waitForTimeout(1500);console.log('R desde mapa '+await q.evaluate(st));
await q.evaluate("scrollTo(0,500)");await q.waitForTimeout(400);console.log('R desde mapa scrollTo '+await q.evaluate(st));
await b.close()
