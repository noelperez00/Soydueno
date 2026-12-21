import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const U=['https://soydueno.com/','https://soydueno.com/propiedades/santiago','https://soydueno.com/propiedades/santiago/gurabo','https://soydueno.com/zonas/cerca-de-la-playa','https://soydueno.com/guias','https://soydueno.com/propiedad/elevare'];
let k=0;
for(const u of U){const h=await (await fetch(u,{headers:{'User-Agent':'WhatsApp/2.23.20.0'}})).text();const m=h.match(/<meta property="og:image" content="([^"]*)"/);const t=h.match(/<meta property="og:title" content="([^"]*)"/);
 const img=m?m[1].replace(/&amp;/g,'&').replace(/&#38;/g,'&'):'';let st='',ct='';if(img){const r=await fetch(img);st=r.status;ct=r.headers.get('content-type');fs.writeFileSync('cap/og'+(k++)+'.jpg',Buffer.from(await r.arrayBuffer()))}
 console.log('R',u.replace('https://soydueno.com',''),'|',t?.[1]?.slice(0,50),'|',img.slice(0,70),'|',st,ct)}
