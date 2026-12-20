import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
await q.goto('https://soydueno.com/propiedades/santiago');await q.waitForTimeout(3500);await q.screenshot({path:'cap/b_lista.png'});
await q.evaluate(()=>scrollBy(0,700));await q.waitForTimeout(200);console.log('R asb al deslizar',await q.locator('#asb').getAttribute('class'));await q.waitForTimeout(1500);console.log('R asb quieto',await q.locator('#asb').getAttribute('class'));
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);await q.evaluate(()=>document.querySelectorAll('.ap').forEach(x=>x.classList.add('vi')));const r=q.locator('.pc').first();await r.scrollIntoViewIfNeeded();await q.waitForTimeout(1300);await r.screenshot({path:'cap/b_card.png'});
await q.locator('header [data-a=menu]').click();await q.waitForTimeout(700);await q.screenshot({path:'cap/b_menu.png'});
console.log('R errores',JSON.stringify(E));await b.close();
