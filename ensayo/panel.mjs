import {webkit,devices} from 'playwright';const b=await webkit.launch();const c=await b.newContext({...devices['iPhone 13']});const g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/penthouse-siloe-ii?v='+Date.now());await g.waitForTimeout(4000);
console.log('R ajuste',await g.evaluate(()=>getComputedStyle(document.querySelector('#ti .sl img')).objectFit));
await g.screenshot({path:'cap/g1.png'});
await g.locator('#ti .sl').first().click();await g.waitForTimeout(800);console.log('R visor',await g.locator('#vw').isVisible(),await g.locator('#vwn').innerText());await g.screenshot({path:'cap/g2.png'});
await g.evaluate(()=>{const t=document.querySelector('#vwt');t.scrollLeft=t.clientWidth*1});await g.waitForTimeout(800);console.log('R visor 2',await g.locator('#vwn').innerText(),await g.locator('#vwt .vwi').nth(1).locator('video').count());await g.screenshot({path:'cap/g3.png'});
await g.locator('#vw .vwc').click();await g.waitForTimeout(500);console.log('R cerrado',await g.locator('#vw').isHidden(),'ti en',await g.evaluate(()=>Math.round(document.querySelector('#ti').scrollLeft/document.querySelector('#ti').clientWidth)));
await g.evaluate(()=>{const t=document.querySelector('#ti');t.scrollLeft=t.clientWidth});await g.waitForTimeout(600);await g.screenshot({path:'cap/g4.png'});await g.locator('.vwb').first().click();await g.waitForTimeout(800);console.log('R video pantalla',await g.locator('#vwn').innerText());
console.log('R errores',er.join('|')||0);await b.close();
