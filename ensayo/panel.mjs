import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage();
await q.goto('https://soydueno.com/');await q.waitForSelector('.hca .pc');await q.waitForTimeout(1200);
const info="JSON.stringify({y:scrollY,se:document.scrollingElement.scrollTop,sh:document.documentElement.scrollHeight,bh:document.body.scrollHeight,ih:innerHeight,vv:visualViewport.height,ofs:visualViewport.offsetTop})";
await q.evaluate("scrollTo(0,526)");await q.waitForTimeout(500);console.log('R antes '+await q.evaluate(info));
await q.evaluate("document.querySelectorAll('.hca .pc .go')[0].click()");await q.waitForTimeout(1500);console.log('R ficha '+await q.evaluate(info));
await q.goBack();await q.waitForTimeout(1500);console.log('R volver '+await q.evaluate(info));
await q.evaluate("scrollTo(0,1000)");await q.waitForTimeout(500);console.log('R a1000 '+await q.evaluate(info));
await q.mouse.wheel(0,400);await q.waitForTimeout(800);console.log('R rueda '+await q.evaluate(info));
// sin goBack de playwright: popstate manual
await q.evaluate("scrollTo(0,526)");await q.waitForTimeout(300);await q.evaluate("document.querySelectorAll('.hca .pc .go')[0].click()");await q.waitForTimeout(1500);
await q.evaluate("history.back()");await q.waitForTimeout(1500);console.log('R volver2 '+await q.evaluate(info));await b.close()
