import {chromium,webkit,devices} from 'playwright';
for (const [n,B,d] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,devices['Pixel 7']]]){const b=await B.launch(),c=await b.newContext({...d}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.addInitScript("window.__n=0;new MutationObserver(m=>{for(const x of m)if(x.target.id==='v')window.__n++}).observe(document,{childList:true,subtree:true});addEventListener('scroll',()=>{(window.__y=window.__y||[]).push(Math.round(scrollY))})");
await q.goto('https://soydueno.com/');await q.waitForSelector('.hca .pc');await q.waitForTimeout(1200);
await q.evaluate("scrollTo(0,document.querySelector('.hca').getBoundingClientRect().top+scrollY-150)");await q.waitForTimeout(800);const y0=await q.evaluate('scrollY');
await q.evaluate('window.__n=0;window.__y=[]');await q.evaluate("(()=>{const b=document.querySelectorAll('.hca .pc .go')[0];b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b.click()})()");await q.waitForTimeout(2500);
const dib=await q.evaluate('window.__n'),fo=await q.locator('#ti .ph').count(),ya=await q.evaluate('scrollY'),pasos=await q.evaluate('window.__y||[]');
await q.evaluate('window.__y=[]');await q.goBack();await q.waitForTimeout(1500);const y1=await q.evaluate('scrollY'),p2=await q.evaluate('window.__y||[]');
console.log("R "+n,'ficha: dibujos',dib,'fotos',fo,'arriba',ya,'pasos',JSON.stringify(pasos.slice(0,8)),'| volver',y1,'de',y0,'pasos',JSON.stringify(p2.slice(0,8)),'errores',JSON.stringify(E));
const pq=await c.newPage();await pq.goto('https://soydueno.com/panel/');await pq.waitForTimeout(2000);console.log("R "+n,'panel',await pq.evaluate("getComputedStyle(document.documentElement).overscrollBehaviorY"));await b.close()}
