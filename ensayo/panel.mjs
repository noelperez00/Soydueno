import {chromium} from 'playwright';const b=await chromium.launch();const g=await b.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});
const sm=await (await g.request.get('https://soydueno.com/sitemap.xml?v='+Date.now())).text();const V=[...sm.matchAll(/<video:content_loc>([^<]*)<\/video:content_loc>/g)].map(m=>m[1]);console.log('R videos en sitemap',V.length);
for(const u of V.slice(0,40)){const r=await g.request.head(u);const t=u.replace(/\.(mp4|mov|webm)$/i,'-p.jpg');const r2=await g.request.head(t);if(r.status()!==200||r2.status()!==200)console.log('R falla',u,r.status(),r2.status())}
console.log('R revisados',V.length);
const h=await (await g.request.get('https://soydueno.com/propiedad/terreno-la-ensenada')).text();const L=[...h.matchAll(/application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1])['@graph'].map(x=>x['@type']).join('+'));console.log('R ficha ld',L.join(' '));await b.close();
