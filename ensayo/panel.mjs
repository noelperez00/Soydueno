import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await pg.goto('https://soydueno.com/?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(1500);
const r=await pg.evaluate(()=>{const c=document.querySelector('.pcl');const out=[];let e=c;for(let i=0;i<4&&e;i++){const cs=getComputedStyle(e);out.push(`${e.tagName}.${e.className} h=${e.offsetHeight} disp=${cs.display} ai=${cs.alignItems} gar=${cs.gridAutoRows} minh=${cs.minHeight}`);e=e.parentElement}
const kids=[...c.children].map(k=>`${k.tagName}.${k.className} h=${k.offsetHeight} mt=${getComputedStyle(k).marginTop} flex=${getComputedStyle(k).flex}`);return out.concat(['--hijos'],kids)});
r.forEach(x=>console.log('R',x));await b.close();
