// Mapas de Soy Dueño: MapLibre con el estilo de OpenFreeMap (sin clave). Se descarga solo cuando hace falta.
{
const RD={centro:[-70.3,18.85],zoom:6.6},LIM=[[-72.2,17.3],[-68.1,20.1]];
const carga=()=>window.maplibregl?Promise.resolve(window.maplibregl):(carga.p||(carga.p=new Promise((ok,no)=>{
  const l=document.createElement('link');l.rel='stylesheet';l.href='/mapa/maplibre-gl.css';document.head.append(l);
  const s=document.createElement('script');s.src='/mapa/maplibre-gl.js';s.onload=()=>ok(window.maplibregl);s.onerror=()=>{carga.p=null;s.remove();no(new Error('No se pudo cargar el mapa.'))};document.head.append(s)})));
// Estilo sin los créditos en inglés: se ponen en español con AttributionControl (el estilo se descarga una vez).
const ESTILO='https://tiles.openfreemap.org/styles/positron',CRED='<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · Datos de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© colaboradores de OpenStreetMap</a>';
const estilo=()=>estilo.p||(estilo.p=fetch(ESTILO).then(r=>{if(!r.ok)throw 0;return r.json()}).then(s=>{for(const k in s.sources||{})delete s.sources[k].attribution;return s}).catch(e=>{estilo.p=null;throw e}));
// Círculo aproximado (metros) como polígono, para no mostrar la dirección exacta.
const circulo=(lng,lat,m=250,n=48)=>{const c=[],dy=m/111320,dx=m/(111320*Math.cos(lat*Math.PI/180));for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;c.push([lng+dx*Math.cos(a),lat+dy*Math.sin(a)])}return{type:'Feature',geometry:{type:'Polygon',coordinates:[c]}}};
async function crea(el,o={}){
  const [ml,st]=await Promise.all([carga(),estilo()]),m=new ml.Map({container:el,style:st,center:o.centro||RD.centro,zoom:o.zoom??RD.zoom,maxBounds:o.libre?undefined:[[-75,16],[-65,22]],attributionControl:false,cooperativeGestures:!!o.coop,dragRotate:false,pitchWithRotate:false,touchPitch:false,locale:{'CooperativeGesturesHandler.WindowsHelpText':'Use Ctrl + rueda para acercar el mapa','CooperativeGesturesHandler.MacHelpText':'Use ⌘ + rueda para acercar el mapa','CooperativeGesturesHandler.MobileHelpText':'Use dos dedos para mover el mapa','NavigationControl.ZoomIn':'Acercar','NavigationControl.ZoomOut':'Alejar','AttributionControl.ToggleAttribution':'Créditos del mapa'}});
  m.touchZoomRotate.disableRotation();const at=new ml.AttributionControl({compact:true,customAttribution:CRED});m.addControl(at,'bottom-right');m.once('load',()=>el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));if(o.nav!==false)m.addControl(new ml.NavigationControl({showCompass:false}),'top-right');
  if(o.area)m.on('load',()=>{m.addSource('area',{type:'geojson',data:circulo(o.area[0],o.area[1])});m.addLayer({id:'area-f',type:'fill',source:'area',paint:{'fill-color':'#145f9c','fill-opacity':.16}});m.addLayer({id:'area-l',type:'line',source:'area',paint:{'line-color':'#145f9c','line-width':2}})});
  return m}
const corto=n=>n>=1e6?'US$'+(Math.round(n/1e5)/10).toString().replace(/\.0$/,'')+'M':n>=1e3?'US$'+Math.round(n/1e3)+'K':'US$'+Math.round(n);
window.MAPA={carga,crea,circulo,corto,RD,LIM};
}
