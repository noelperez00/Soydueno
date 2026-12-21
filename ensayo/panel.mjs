import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await g.goto('https://soydueno.com/');await g.waitForTimeout(4000);
const card=g.locator('.hca .tc, .hca article, .hca > *').filter({hasText:'Paseo Gurabo'}).first();await card.scrollIntoViewIfNeeded();await g.waitForTimeout(1500);
console.log('R img',await card.locator('img').first().getAttribute('src'));await card.screenshot({path:'cap/s1.png'});
const r=await g.request.get('https://soydueno.com/img/paseo-gurabo/4-m.jpg');console.log('R mini',r.status());await b.close();
