import {chromium} from 'playwright';
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const r=await pg.goto('https://soydueno.com/propiedad/terreno-cantabria',{waitUntil:'load',timeout:60000});
await pg.waitForTimeout(2500);const t=await pg.evaluate(()=>document.body.innerText);
console.log('R status',r.status(),'errores',errs.length);
for(const k of ['7,627,500','4,500','Cantabria','1,695','negociable','Algenis']) console.log('R',k,t.includes(k));
const n=await pg.evaluate(()=>[...document.images].filter(i=>i.src.includes('terreno-cantabria')&&i.naturalWidth>0).length);console.log('R fotos cargadas',n);
await b.close();
