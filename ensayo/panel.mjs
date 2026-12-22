import {chromium} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),g=await b.newPage({viewport:{width:1600,height:900}});await g.goto('https://soydueno.com/?v='+Date.now());await g.waitForTimeout(5000);await g.screenshot({path:'cap/h1.png'});
console.log('R fondo',await g.evaluate(()=>getComputedStyle(document.querySelector('.hxf')).backgroundImage.slice(0,80)));await b.close();
