import {chromium,webkit,devices} from 'playwright';
for (const [n,B,d] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){const b=await B.launch(),c=await b.newContext({...d}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.addInitScript("window.__n=0;new MutationObserver(m=>{for(const x of m)if(x.target.id==='v')window.__n++}).observe(document,{childList:true,subtree:true});");
await q.goto('https://soydueno.com/');await q.waitForSelector('.hca .pc');await q.waitForTimeout(1200);
await q.evaluate("scrollTo(0,document.querySelector('.hca').getBoundingClientRect().top+scrollY-150)");await q.waitForTimeout(500);const y0=await q.evaluate('scrollY');
await q.evaluate('window.__n=0');await q.evaluate("(()=>{const b=document.querySelectorAll('.hca .pc .go')[1];b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b.click()})()");await q.waitForTimeout(2500);
const dib=await q.evaluate('window.__n'),fo=await q.locator('#ti .ph').count();await q.screenshot({path:`cap/f_${n}.png`});
await q.goBack();await q.waitForTimeout(1200);const y1=await q.evaluate('scrollY');
console.log(n,'dibujos de la ficha',dib,'fotos',fo,'volver',y1,'de',y0,'errores',JSON.stringify(E));await b.close()}
