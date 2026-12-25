import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
await pg.goto('https://soydueno.com/propiedad/penthouse-cerro-alto?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
const g=()=>pg.evaluate(()=>[document.querySelector('#cP').value,document.querySelector('#cIo').innerText,document.querySelector('[data-a=cPl][aria-pressed=true]')?.dataset.u,document.querySelector('#cT').value,document.querySelector('#cC').innerText,document.querySelector('#cK').innerText]);
await pg.evaluate(()=>{document.querySelector('.tbm button:nth-child(2)')?.click()});await pg.waitForTimeout(1500);
console.log('R '+JSON.stringify(await g()));
console.log('R ancho',await pg.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]));
console.log('R errores',err.length);await b.close();
