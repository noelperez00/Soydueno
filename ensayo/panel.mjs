import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),g=await c.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('https://soydueno.com/propiedad/penthouse-siloe-ii');await g.waitForTimeout(3500);
console.log('R cuota USD',(await g.innerText('#fcu')).replace(/\n/g,' '));
await g.evaluate(()=>{localStorage.setItem('sd-sim',JSON.stringify({ini:20,mi:0,pl:20,mon:'RD'}))});await g.reload();await g.waitForTimeout(3500);
console.log('R cuota con pesos elegidos',(await g.innerText('#fcu')).replace(/\n/g,' '));await g.locator('#fcu').screenshot({path:'cap/cuota.png'});
await g.goto('https://soydueno.com/propiedades/santiago');await g.waitForTimeout(3000);
let mal=0,vis=0;for(let y=300;y<4000;y+=137){await g.evaluate(y=>scrollTo(0,y),y);await g.waitForTimeout(80);await g.mouse.wheel(0,1);await g.waitForTimeout(1300);const r=await g.evaluate(()=>{const w=document.querySelector('#waf');if(!w)return{n:1};const a=w.getBoundingClientRect(),o=getComputedStyle(w).opacity;const t=[...document.querySelectorAll('#v .gu,#v .shb')].some(e=>{const q=e.getBoundingClientRect();return q.right>a.left&&q.left<a.right&&q.bottom>a.top&&q.top<a.bottom});return{o:+o,t}});if(r.o>0.5){vis++;if(r.t)mal++}}
console.log('R flotante visible',vis,'veces; encima de un botón',mal);
console.log('R errores',er.join('|')||0);await b.close();
