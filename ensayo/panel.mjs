import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),q=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await q.goto('https://soydueno.com/');await q.waitForTimeout(4000);await q.evaluate(()=>{const r=document.querySelector('.hxb').getBoundingClientRect();window.scrollBy(0,r.top-120)});await q.waitForTimeout(700);await q.screenshot({path:'cap/kt1.png'});
await q.locator('.hxt button').nth(1).click();await q.waitForTimeout(600);await q.screenshot({path:'cap/kt2.png'});await b.close();
