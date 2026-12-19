import {chromium,webkit,devices} from 'playwright';
const b=await chromium.launch(),q=await b.newPage({viewport:{width:1280,height:800}});
await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(1200);
await q.evaluate("for(const x of document.querySelectorAll('.ap'))x.classList.add('vi')");await q.waitForTimeout(800);
await q.screenshot({path:'cap/full_pc.png',fullPage:true});
console.log('R alto '+await q.evaluate('document.documentElement.scrollHeight'));
console.log('R secciones '+await q.evaluate("[...document.querySelectorAll('.pt>section,footer,.vd')].map(s=>s.className+':'+Math.round(s.getBoundingClientRect().height)).join(' | ')"));
console.log('R pie '+(await q.locator('footer').innerText()).replace(/\n/g,' | '));
await b.close();
