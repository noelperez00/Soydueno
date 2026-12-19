import fs from 'fs';fs.mkdirSync('cap/a',{recursive:true});
const T={BANRESERVAS:['Banreservas','Banco de Reservas'],POPULAR:['App Popular','Banco Popular Dominicano'],BHD:['BHD'],SCOTIABANK:['Scotia en linea','Scotiabank Republica Dominicana'],APAP:['APAP'],LA_NACIONAL:['La Nacional ahorros'],VIMENCA:['Banco Vimenca'],BANESCO:['Banesco Republica Dominicana','Banesco Movil'],ADEMI:['Banco Ademi','Ademi'],BONAO:['Abonap','Abonet'],BANCOTUI:['Bancotui','Banco Cotui'],JMMB:['JMMB Bank Dominicana','JMMB Republica Dominicana']};
for(const [k,ts] of Object.entries(T)){const o=[];let i=0;for(const t of ts){try{
 const r=await fetch('https://itunes.apple.com/search?'+new URLSearchParams({term:t,country:'do',entity:'software',limit:'6'}));const j=await r.json();
 for(const a of j.results||[]){i++;const im=await fetch(a.artworkUrl512||a.artworkUrl100);fs.writeFileSync(`cap/a/${k}__b${i}.png`,Buffer.from(await im.arrayBuffer()));o.push(`b${i}:${a.trackName}〔${a.sellerName}〕`)}}catch(e){o.push('FALLA '+t)}}
 console.log('R '+k+' | '+o.join(' ; '))}
