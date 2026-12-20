for(const t of ['amenity:university','amenity:school','shop:supermarket','amenity:hospital','amenity:clinic','shop:mall','aeroway:aerodrome']){
 const r=await fetch(`https://photon.komoot.io/reverse?lat=19.428&lon=-70.741&radius=8&limit=5&osm_tag=${t}`,{headers:{'User-Agent':'SoyDueno/1.0 (https://soydueno.com)'}});const j=await r.json().catch(()=>null);
 console.log('R',t,r.status,JSON.stringify((j?.features||[]).map(f=>[f.properties.name,f.geometry.coordinates.map(x=>+x.toFixed(3)).join(',')])))}
const r=await fetch('https://overpass.kumi.systems/api/interpreter?data='+encodeURIComponent('[out:json];node(1);out;'));console.log('R kumi',r.status,(await r.text()).replace(/\s+/g,' ').slice(0,700));
