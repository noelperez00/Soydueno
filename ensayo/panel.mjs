import {chromium} from 'playwright';import fs from 'fs';fs.mkdirSync('cap/choco',{recursive:true});
const P=[[-70.467355, 19.737887], [-70.466552, 19.731217], [-70.466927, 19.73119], [-70.467306, 19.73116], [-70.467773, 19.73111], [-70.468101, 19.731073], [-70.468558, 19.731041], [-70.469003, 19.731038], [-70.469431, 19.731028], [-70.469792, 19.73101], [-70.470098, 19.730988], [-70.470401, 19.730982], [-70.470697, 19.730962], [-70.470957, 19.730953], [-70.471411, 19.730935], [-70.471819, 19.730918], [-70.472375, 19.730929], [-70.472978, 19.731926], [-70.473551, 19.732486], [-70.473742, 19.73369], [-70.473481, 19.734309], [-70.472919, 19.735009], [-70.471777, 19.735973], [-70.470749, 19.73642], [-70.46996, 19.736678], [-70.468965, 19.736967], [-70.467915, 19.737664], [-70.467355, 19.737887]];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const H=(w,h)=>`<!doctype html><html><head><link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet"><script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script><style>html,body,#m{margin:0;width:${w}px;height:${h}px}.maplibregl-ctrl-attrib,.maplibregl-ctrl-logo{display:none}</style></head><body><div id="m"></div></body></html>`;
async function mapa(w,h,cam){const g=await b.newPage({viewport:{width:w,height:h}});const E=[];g.on('pageerror',e=>E.push(e.message));g.on('console',m=>{if(m.type()==='error')E.push(m.text())});
 await g.setContent(H(w,h));await g.waitForFunction(()=>window.maplibregl,null,{timeout:30000});
 await g.evaluate(({P,cam})=>new Promise(ok=>{const m=new maplibregl.Map({container:'m',preserveDrawingBuffer:true,fadeDuration:0,interactive:false,maxPitch:85,
  style:{version:8,sources:{s2:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:15},
   dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14},
   lote:{type:'geojson',data:{type:'Feature',geometry:{type:'Polygon',coordinates:[P]}}}},
   layers:[{id:'s2',type:'raster',source:'s2',paint:{'raster-saturation':0.15,'raster-contrast':0.08}},
    {id:'f',type:'fill',source:'lote',paint:{'fill-color':'#ffffff','fill-opacity':0.18}},
    {id:'l0',type:'line',source:'lote',paint:{'line-color':'#0c2f48','line-width':7,'line-opacity':0.55}},
    {id:'l',type:'line',source:'lote',paint:{'line-color':'#ffffff','line-width':3.5}}],
   terrain:{source:'dem',exaggeration:1.5},sky:{}},...cam});
  window.M=m;m.on('error',e=>console.error('maperr',e.error?.message||''));m.once('idle',()=>setTimeout(ok,1500))}),{P,cam});
 return {g,E}}
const C=[-70.47017,19.7328];
// 1) Vista principal oblicua
let {g,E}=await mapa(1600,1000,{center:[-70.4708,19.7312],zoom:14.6,pitch:68,bearing:-8});
const pr=await g.evaluate(()=>[[-70.47017,19.7328],[-70.5180,19.7590],[-70.4083,19.7499]].map(p=>{const q=M.project(p);return [Math.round(q.x),Math.round(q.y)]}));
console.log('R hero',JSON.stringify(pr),'errores',E.length,E.slice(0,2).join(' ; '));
await g.screenshot({path:'cap/choco/hero.jpg',type:'jpeg',quality:92});await g.close();
// 2) Contexto: Sosúa, Cabarete y el mar
({g,E}=await mapa(1600,1000,{center:[-70.468,19.744],zoom:12.6,pitch:50,bearing:0}));
const pr2=await g.evaluate(()=>[[-70.47017,19.7328],[-70.5180,19.7590],[-70.4083,19.7499],[-70.5700,19.7579]].map(p=>{const q=M.project(p);return [Math.round(q.x),Math.round(q.y)]}));
console.log('R ctx',JSON.stringify(pr2),'errores',E.length);
await g.screenshot({path:'cap/choco/ctx.jpg',type:'jpeg',quality:92});await g.close();
// 3) Vuelo: 96 cuadros girando alrededor del terreno
({g,E}=await mapa(1280,720,{center:C,zoom:14.9,pitch:66,bearing:-40}));
const t0=Date.now();
for(let i=0;i<96;i++){await g.evaluate(i=>new Promise(ok=>{M.jumpTo({bearing:-40+i*0.9,zoom:14.9+i*0.004});M.once('idle',()=>ok());M.triggerRepaint()}),i);
 await g.screenshot({path:'cap/choco/f'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:88})}
console.log('R vuelo',Math.round((Date.now()-t0)/1000)+'s','errores',E.length);
await b.close();
