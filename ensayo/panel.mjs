import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext({...devices['iPhone 13']});
const y="scrollY";
async function caso(nom,fn){const q=await c.newPage();await q.goto('https://soydueno.com/');await q.waitForSelector('.hx');await q.waitForTimeout(800);await fn(q);await q.waitForTimeout(600);
 await q.evaluate("scrollTo(0,400)");await q.waitForTimeout(300);const a=await q.evaluate(y);await q.evaluate("scrollTo(0,0);scrollTo(0,450)");await q.waitForTimeout(300);const b2=await q.evaluate(y);await q.evaluate("document.documentElement.scrollTop=500");await q.waitForTimeout(300);const c2=await q.evaluate(y);
 console.log(`R ${nom}: ${a} ${b2} ${c2}`);await q.close()}
await caso('sin mapa',async q=>{});
await caso('abre y cierra rápido',async q=>{await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(100);await q.locator('[data-a=mpX]').click()});
await caso('abre carga y cierra',async q=>{await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(4000);await q.locator('[data-a=mpX]').click()});
await caso('carga maplibre sin abrir',async q=>{await q.evaluate("MAPA.carga()");await q.waitForTimeout(3000)});
await caso('mapa en div y remove',async q=>{await q.evaluate("(async()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99';document.body.append(d);const m=await MAPA.crea(d,{});await new Promise(r=>setTimeout(r,2500));m.remove();d.remove()})()");await q.waitForTimeout(3500)});
await caso('toca marcador y cierra',async q=>{await q.locator('[data-a=mapa]').first().click();await q.waitForTimeout(4000);await q.locator('.mk').first().click();await q.waitForTimeout(500);await q.locator('[data-a=mpX]').click()});
await b.close()
