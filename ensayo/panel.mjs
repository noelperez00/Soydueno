import {webkit,chromium,devices} from 'playwright';
for (const [n,B,d] of [['safari',webkit,devices['iPhone 13']],['chrome',chromium,{viewport:{width:1280,height:800}}]]){
const b=await B.launch(),c=await b.newContext({...d}),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));const R=(...a)=>console.log('R '+n+' '+a.join(' '));
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(1200);await q.screenshot({path:`cap/m_${n}.png`});
R('registrese',await q.locator('.hre').isVisible(),'menu',await q.locator('.mn').isVisible(),'nav',await q.locator('.nv').isVisible(),'ancho',await q.evaluate('document.documentElement.scrollWidth'));
await q.locator('.hre').click();await q.waitForTimeout(300);R('registro',await q.locator('#dt').innerText(),await q.locator('.rgo button').count());await q.locator('[data-a=x]').click();
if(n==='safari'){await q.locator('.mn').click();await q.waitForTimeout(400);await q.screenshot({path:'cap/menu_safari.png'});await q.locator('#mn [data-a=comoV]').click();await q.waitForTimeout(1200);R('cómo funciona y',await q.evaluate('scrollY'))}
await q.selectOption('#hH','1').catch(()=>{});await q.locator('[data-a=hxB]').click();await q.waitForTimeout(800);R('busca',await q.locator('#lh').innerText(),await q.locator('#ls .pc').count());
R('errores',JSON.stringify(E));await b.close()}
