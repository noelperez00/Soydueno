import {chromium} from 'playwright';const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await g.goto('https://soydueno.com/?v='+Date.now());await g.waitForTimeout(3000);const q=g.locator('.pq');await q.scrollIntoViewIfNeeded();await g.waitForTimeout(900);await q.screenshot({path:'cap/guia.png'});
for(const id of ['solengo','siena','torre-zorzal-a2']){await g.goto('https://soydueno.com/propiedad/'+id+'?v='+Date.now());await g.waitForTimeout(3000);
 const pp=g.locator('.ppg');console.log('R',id,'plan',await pp.count(),(await pp.count())?(await pp.innerText()).replace(/\n/g,' | ').slice(0,280):'');
 const m=g.locator('.m2s');console.log('R',id,'m2',await m.count(),(await m.count())?(await m.innerText()).replace(/\n/g,' | '):'');
 console.log('R',id,'cnf',await g.locator('.cnf').count()?await g.locator('.cnf').innerText():'-');
 if(await pp.count()){await pp.scrollIntoViewIfNeeded();await pp.screenshot({path:'cap/plan-'+id+'.png'})}
 if(await m.count()){await m.scrollIntoViewIfNeeded();await m.screenshot({path:'cap/m2-'+id+'.png'})}}
await b.close();
