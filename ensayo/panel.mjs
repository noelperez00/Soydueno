import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']}),q=await c.newPage();
for(const [u,n] of [['/','inicio'],['/propiedad/riviera-golf-playa-dorada','ficha'],['/panel/','panel'],['/propietario/','propietario']]){
 await q.goto('https://soydueno.com'+u);await q.waitForTimeout(2500);
 const r=await q.evaluate(async()=>{await document.fonts.ready;return [getComputedStyle(document.body).fontFamily.split(',')[0],document.fonts.check('16px Inter')]});
 if(n==='ficha')await q.evaluate("document.querySelector('h1').scrollIntoView({block:'start'});scrollBy(0,-70)");await q.waitForTimeout(400);
 await q.screenshot({path:`cap/f_${n}.png`});console.log(`R ${n} ${JSON.stringify(r)}`)}
await b.close();
