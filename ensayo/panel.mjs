import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const err=[];pg.on('pageerror',e=>err.push(e.message));
const est=()=>pg.evaluate(()=>[location.pathname,document.body.className,document.querySelector('#bq')?.value,document.querySelector('#lh')?.innerText,document.querySelectorAll('#bq').length,!!document.querySelector('#hqc')]);
const busca=async q=>{try{await pg.click('#bq',{timeout:5000});await pg.fill('#bq','');await pg.keyboard.type(q,{delay:50});await pg.waitForTimeout(700);const s=await pg.evaluate(()=>[...document.querySelectorAll('[role=option]')].length);await pg.keyboard.press('Enter');await pg.waitForTimeout(1500);return [q,s,await est()]}catch(e){return [q,'ERR '+e.message.slice(0,120)]}};
await pg.goto('https://soydueno.com/',{waitUntil:'networkidle'});await pg.waitForTimeout(1200);
console.log('R uno '+JSON.stringify(await busca('Cerro Alto')));
await pg.goBack();await pg.waitForTimeout(1500);console.log('R atras '+JSON.stringify(await est()));
console.log('R dos '+JSON.stringify(await busca('gurabo')));
console.log('R errores',err.length,err.join('/'));await b.close();
