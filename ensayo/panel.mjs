import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']});
const info="JSON.stringify({y:scrollY,sc:[...document.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>e.tagName+'.'+e.className+'#'+e.id+':'+e.scrollTop)})";
async function caso(nom,css){const q=await c.newPage();await q.goto('https://soydueno.com/');await q.waitForSelector('.hca .pc');if(css)await q.addStyleTag({content:css});await q.waitForTimeout(1000);
await q.evaluate("scrollTo(0,526)");await q.waitForTimeout(400);await q.evaluate("document.querySelectorAll('.hca .pc .go')[0].click()");await q.waitForTimeout(1500);
await q.evaluate("history.back()");await q.waitForTimeout(1200);const a=await q.evaluate(info);await q.evaluate("scrollTo(0,0)");await q.waitForTimeout(300);const z=await q.evaluate('scrollY');await q.evaluate("scrollTo(0,900)");await q.waitForTimeout(300);
console.log('R '+nom+' volver '+a+' a0='+z+' a900='+await q.evaluate('scrollY'));await q.close()}
await caso('normal');
await caso('sin-min-height','body{min-height:0!important}');
await caso('sin-overscroll','html{overscroll-behavior-y:auto!important}');
await caso('sin-clip','body{overflow-x:visible!important}');
await caso('sin-sticky','#mb{position:static!important}');
await caso('sin-ap','.ap{transform:none!important;transition:none!important}.hxf{animation:none!important}');
await b.close()
