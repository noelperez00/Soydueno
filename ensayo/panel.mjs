import {chromium,devices} from 'playwright';
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],locale:'es-DO'}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const E=[];g.on('pageerror',e=>E.push(e.message));
await g.goto('https://soydueno.com/propiedad/solar-el-embrujo');await g.waitForTimeout(5000);
const t=await g.evaluate(()=>document.body.innerText);console.log('R ficha',/2,600 m²/.test(t),/3,203/.test(t),[...new Set(t.match(/RD\$[\d,]+[^\n]{0,8}/g)||[])].join(' | '),'errores',E.length);
const h=await (await fetch('https://soydueno.com/propiedad/solar-el-embrujo',{headers:{'User-Agent':'WhatsApp/2.23.20.0'}})).text();console.log('R og',h.match(/<meta property="og:title" content="([^"]*)"/)?.[1]);
await b.close();
