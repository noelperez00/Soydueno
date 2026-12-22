import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch();
const g=await b.newPage({viewport:{width:1440,height:900}});await g.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});await g.goto('https://soydueno.com/?v='+Date.now());await g.waitForTimeout(4000);
for(let y=0;y<9000;y+=600){await g.mouse.wheel(0,600);await g.waitForTimeout(250)}await g.waitForTimeout(1500);await g.screenshot({path:'cap/fd.png',fullPage:true});
const m=await (await b.newContext({...devices['iPhone 13']})).newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});await m.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});await m.goto('https://soydueno.com/?v='+Date.now());await m.waitForTimeout(4000);
for(let y=0;y<12000;y+=500){await m.mouse.wheel(0,500);await m.waitForTimeout(200)}await m.waitForTimeout(1500);await m.screenshot({path:'cap/fm.png',fullPage:true});
const E=[];m.on('pageerror',e=>E.push(e.message));await m.locator('[data-a="hxL"]').first().click();await m.waitForTimeout(2500);console.log('R ver todas',m.url(),await m.locator('.pc').count());console.log('R errores',E.length,E.join('|').slice(0,200));await b.close();
