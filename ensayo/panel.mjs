import {webkit,devices} from 'playwright';
const b=await webkit.launch(),c=await b.newContext(devices['iPhone 13']),q=await c.newPage(),E=[];q.on('pageerror',e=>E.push(String(e)));
const full=async(n)=>{await q.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0)});await q.waitForTimeout(1200);await q.screenshot({path:`cap/${n}.png`,fullPage:true})};
const shot=async n=>{await q.waitForTimeout(700);await q.screenshot({path:`cap/${n}.png`})};
await q.goto('https://soydueno.com/');await q.waitForTimeout(4000);await full('a_home');
await q.locator('header [data-a=menu], header button[aria-label*="enú"]').first().click().catch(()=>{});await shot('a_menu');
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);
const rg=q.locator('header >> text=Regístrese');if(await rg.count()){await rg.first().click();await shot('a_registro')}
await q.goto('https://soydueno.com/propiedades/santiago');await q.waitForTimeout(3500);await full('a_lista');
await q.locator('.lsh [data-x=busca]').click().catch(()=>{});await shot('a_avisarme');
await q.goto('https://soydueno.com/propiedades/santiago');await q.waitForTimeout(3000);await q.locator('[data-a=mapa]').first().click().catch(()=>{});await q.waitForTimeout(2500);await shot('a_mapa');
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);await q.locator('[data-a=vender]').first().click().catch(()=>{});await shot('a_vender');
await q.goto('https://soydueno.com/comparar/el-valle-apartamento~vera-condos~gardeno-a2');await q.waitForTimeout(3000);await full('a_comparar');
await q.goto('https://soydueno.com/seleccion/el-valle-apartamento~vera-condos');await q.waitForTimeout(3000);await full('a_seleccion');
await q.goto('https://soydueno.com/');await q.waitForTimeout(3000);await q.locator('#asb').click().catch(()=>{});await shot('a_asistente');
await q.goto('https://soydueno.com/propiedad/vera-condos');await q.waitForTimeout(3500);await q.locator('[data-a=quiero]').first().click().catch(()=>{});await shot('a_quiero');
await q.goto('https://soydueno.com/propiedad/vera-condos');await q.waitForTimeout(3500);await q.locator('.ga [data-a=comp]').first().click().catch(()=>{});await shot('a_compartir');
console.log('R errores',JSON.stringify(E));await b.close();
