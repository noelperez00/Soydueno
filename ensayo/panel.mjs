const r=await fetch('https://soydueno.com/hoy',{redirect:'manual'});console.log('R',r.status,r.headers.get('location'));
const s=await fetch('https://soydueno.com/sitemap.xml');console.log('R mapa',s.status);
