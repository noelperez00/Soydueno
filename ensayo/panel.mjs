const UA='Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const sm=await (await fetch('https://soydueno.com/sitemap.xml',{headers:{'User-Agent':UA}})).text();
const locs=[...sm.matchAll(/<(loc|image:loc|video:content_loc|video:thumbnail_loc)>([^<]+)</g)].map(m=>[m[1],m[2].replace(/&amp;/g,'&')]);
console.log('R sitemap urls',locs.length);
const extra=['http://soydueno.com/','https://www.soydueno.com/','https://soydueno.com/index.html','https://soydueno.com/propiedades/','https://soydueno.com/feria/','https://soydueno.com/feria','https://soydueno.com/propiedad/no-existe','https://soydueno.com/guia','https://soydueno.com/propietario/','https://soydueno.com/panel/','https://soydueno.com/desarrolladores','https://soydueno.com/api/catalogo'];
const all=[...locs,...extra.map(u=>['extra',u])];const bad={};
for(const [k,u] of all){try{const r=await fetch(u,{headers:{'User-Agent':UA},redirect:'manual'});if(r.status!==200){(bad[r.status]??=[]).push(k+' '+u+(r.headers.get('location')?' -> '+r.headers.get('location'):''))}}catch(e){(bad.err??=[]).push(u+' '+e.message)}}
for(const s in bad)console.log('R',s,bad[s].length,'\nR  '+bad[s].slice(0,12).join('\nR  '));
// Lo que encuentra Google en los enlaces de la página
const h=await (await fetch('https://soydueno.com/',{headers:{'User-Agent':UA}})).text();
const hrefs=[...new Set([...h.matchAll(/href="(\/[^"#?]*)"/g)].map(m=>m[1]))].slice(0,80);const b2=[];
for(const p of hrefs){const r=await fetch('https://soydueno.com'+p,{headers:{'User-Agent':UA},redirect:'manual'});if(r.status!==200)b2.push(r.status+' '+p+(r.headers.get('location')?' -> '+r.headers.get('location'):''))}
console.log('R enlaces en inicio',hrefs.length,'malos',b2.length,'\nR  '+b2.join('\nR  '));
