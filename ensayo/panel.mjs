import {chromium} from 'playwright';const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/penthouse-siloe-ii?v='+Date.now());await g.waitForTimeout(4000);
console.log('R precio',(await g.locator('.pr').first().innerText()).replace(/\n/g,' '),'| miniaturas',await g.locator('.mi button').count(),'| cuota',(await g.locator('#fcu').count())?(await g.locator('#fcu').innerText()).replace(/\n/g,' '):'-');
await g.screenshot({path:'cap/ph.png'});
const v=await g.request.head('https://soydueno.com/img/siloe-ii/v1.mp4');console.log('R video',v.status(),v.headers()['content-type']);
for(let i=1;i<=10;i++){const r=await g.request.head(`https://soydueno.com/img/siloe-ii/${i}-m.jpg`);if(r.status()!==200)console.log('R falta',i)}console.log('R errores',er.length);await b.close();
