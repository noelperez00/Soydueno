import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const lat=19.4834239,lon=-70.6740282,z=16,n=2**z;const xt=(lon+180)/360*n,yt=(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*n;
console.log('R tile',xt,yt);const X=Math.floor(xt),Y=Math.floor(yt);
for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const r=await fetch(`https://tile.openstreetmap.org/${z}/${X+dx}/${Y+dy}.png`,{headers:{'user-agent':'SoyDueno/1.0 (soydueno.com)'}});fs.writeFileSync(`cap/t_${dx+2}_${dy+2}.png`,Buffer.from(await r.arrayBuffer()));await new Promise(r=>setTimeout(r,250))}
console.log('R ok');
