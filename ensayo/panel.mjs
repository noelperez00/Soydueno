import fs from 'fs';fs.mkdirSync('cap/a',{recursive:true});
const T={CARIBE:'Banco Caribe',LAFISE:'Lafise',ALAVER:'La Vega Real',DUARTE:'Asociacion Duarte',MAGUANA:'Maguana',ATLANTICO:'Banco Atlantico',PROMERICA:'Promerica',MOTOR_CREDITO:'Motor Credito',CIBAO:'Asociacion Cibao',MOCANA:'Asomap',JMMB:'JMMB',SANTA_CRUZ:'Banco Santa Cruz',BDI:'Banco BDI',PERAVIA:'Peravia',UNION:'Banco Union',BANCOTUI:'Bancotui',SCOTIABANK:'Scotiabank Dominicana',BANFONDESA:'Banfondesa',BLH:'Lopez de Haro',ROMANA:'ARAP'};
for(const [k,t] of Object.entries(T)){try{
 const r=await fetch('https://itunes.apple.com/search?'+new URLSearchParams({term:t,country:'do',entity:'software',limit:'6'}));const j=await r.json();
 let i=0;const o=[];for(const a of j.results||[]){i++;const u=a.artworkUrl512||a.artworkUrl100;const im=await fetch(u);fs.writeFileSync(`cap/a/${k}__${i}.png`,Buffer.from(await im.arrayBuffer()));o.push(`${i}:${a.trackName}〔${a.sellerName}〕`)}
 console.log('R '+k+' | '+o.join(' ; '))}catch(e){console.log('R FALLA '+k+' '+e)}}
