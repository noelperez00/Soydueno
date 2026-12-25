import {chromium,devices} from 'playwright';
const b=await chromium.launch();const m=await b.newContext({...devices['iPhone 13']});const pg=await m.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
await pg.goto('https://soydueno.com/propiedad/penthouse-cerro-alto?v='+Date.now(),{waitUntil:'networkidle'});await pg.waitForTimeout(2500);
for(const sel of ['body']){}
const r=await pg.evaluate(()=>{const W=document.documentElement.clientWidth;const o=[];document.querySelectorAll('body *').forEach(e=>{const q=e.getBoundingClientRect();if(q.width&&q.right>W+1){let p=e.parentElement,clip=false;while(p&&p!==document.body){const cs=getComputedStyle(p);if(/(auto|scroll|hidden|clip)/.test(cs.overflowX)){clip=true;break}p=p.parentElement}if(!clip)o.push(e.tagName+'.'+String(e.className).slice(0,40)+' r='+Math.round(q.right)+' w='+Math.round(q.width))}});return [W,document.documentElement.scrollWidth,o.slice(0,12)]});
console.log('R '+JSON.stringify(r));
const s=await pg.evaluate(()=>{const s=[...document.querySelectorAll('script')].map(x=>x.textContent).join('\n');const i=s.indexOf('const calcula');return s.slice(i,i+1200)});console.log('R CAL '+s.replace(/\n/g,' '));
await b.close();
