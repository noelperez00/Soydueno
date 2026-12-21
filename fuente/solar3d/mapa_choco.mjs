import {chromium} from 'playwright';import fs from 'fs';fs.mkdirSync('cap/choco',{recursive:true});
const P=[[-70.467355, 19.737887], [-70.466552, 19.731217], [-70.466927, 19.73119], [-70.467306, 19.73116], [-70.467773, 19.73111], [-70.468101, 19.731073], [-70.468558, 19.731041], [-70.469003, 19.731038], [-70.469431, 19.731028], [-70.469792, 19.73101], [-70.470098, 19.730988], [-70.470401, 19.730982], [-70.470697, 19.730962], [-70.470957, 19.730953], [-70.471411, 19.730935], [-70.471819, 19.730918], [-70.472375, 19.730929], [-70.472978, 19.731926], [-70.473551, 19.732486], [-70.473742, 19.73369], [-70.473481, 19.734309], [-70.472919, 19.735009], [-70.471777, 19.735973], [-70.470749, 19.73642], [-70.46996, 19.736678], [-70.468965, 19.736967], [-70.467915, 19.737664], [-70.467355, 19.737887]];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const H=(w,h)=>`<!doctype html><html><head><link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet"><script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script><style>html,body,#m{margin:0;width:${w}px;height:${h}px}.maplibregl-ctrl-attrib,.maplibregl-ctrl-logo{display:none}</style></head><body><div id="m"></div></body></html>`;
async function mapa(w,h,cam){const g=await b.newPage({viewport:{width:w,height:h}});const E=[];g.on('pageerror',e=>E.push(e.message));
 await g.setContent(H(w,h));await g.waitForFunction(()=>window.maplibregl,null,{timeout:30000});
 await g.evaluate(({P,cam})=>new Promise(ok=>{const m=new maplibregl.Map({container:'m',preserveDrawingBuffer:true,fadeDuration:0,interactive:false,maxPitch:85,
  style:{version:8,sources:{s2:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:15},
   dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14},
   lote:{type:'geojson',data:{type:'Feature',geometry:{type:'Polygon',coordinates:[P]}}}},
   layers:[{id:'s2',type:'raster',source:'s2',paint:{'raster-saturation':0.2,'raster-contrast':0.12,'raster-brightness-min':0.06}},
    {id:'f',type:'fill',source:'lote',paint:{'fill-color':'#9cc3e3','fill-opacity':0.32}},
    {id:'l0',type:'line',source:'lote',paint:{'line-color':'#0c2f48','line-width':8,'line-opacity':0.5}},
    {id:'l',type:'line',source:'lote',paint:{'line-color':'#ffffff','line-width':4}}],
   terrain:{source:'dem',exaggeration:1.4},
   sky:{'sky-color':'#6fa6d6','horizon-color':'#cfe2f1','fog-color':'#cfe2f1','sky-horizon-blend':0.6,'horizon-fog-blend':0.7,'fog-ground-blend':0.85}},...cam});
  window.M=m;m.once('idle',()=>setTimeout(ok,1500))}),{P,cam});
 return {g,E}}
const pj=async(g,L)=>g.evaluate(L=>L.map(p=>{const q=M.project(p);return [Math.round(q.x),Math.round(q.y)]}),L);
const LUG=[[-70.47017,19.7328],[-70.5180,19.7590],[-70.4083,19.7499],[-70.5700,19.7579]];
// Portada: costa, Sosúa, Cabarete y el terreno
let {g,E}=await mapa(1600,1000,{center:[-70.468,19.748],zoom:12.9,pitch:52,bearing:0});
console.log('R portada',JSON.stringify(await pj(g,LUG)),E.length);await g.screenshot({path:'cap/choco/portada.jpg',type:'jpeg',quality:93});await g.close();
// Vista cercana desde el norte (mirando hacia la loma)
({g,E}=await mapa(1600,1000,{center:[-70.4702,19.7318],zoom:14.2,pitch:58,bearing:200}));
console.log('R cerca',JSON.stringify(await pj(g,LUG.slice(0,1))),E.length);await g.screenshot({path:'cap/choco/cerca.jpg',type:'jpeg',quality:93});await g.close();
// Video: del mar al terreno
({g,E}=await mapa(1280,720,{center:[-70.47,19.775],zoom:12.0,pitch:45,bearing:-10}));
const N=150,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,L=(a,b,t)=>a+(b-a)*t;const t0=Date.now();
for(let i=0;i<N;i++){const t=ease(i/(N-1));const cam={center:[L(-70.47,-70.4702,t),L(19.775,19.7318,t)],zoom:L(12.0,14.3,t),pitch:L(45,62,t),bearing:L(-10,25,t)};
 await g.evaluate(c=>new Promise(ok=>{M.jumpTo(c);M.once('idle',()=>ok());M.triggerRepaint()}),cam);
 await g.screenshot({path:'cap/choco/v'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:88})}
console.log('R video',Math.round((Date.now()-t0)/1000)+'s',E.length);
await b.close();
