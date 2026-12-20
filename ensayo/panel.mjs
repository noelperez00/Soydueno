let u='https://maps.app.goo.gl/Qc6wgLf23A9riPiV6?g_st=iw';
for(let i=0;i<5;i++){const r=await fetch(u,{redirect:'manual',headers:{'user-agent':'Mozilla/5.0'}});const l=r.headers.get('location');console.log('R',r.status,(l||'').slice(0,280));if(!l)break;u=new URL(l,u).href}
const r=await fetch('https://soydueno.com/api/mapa?u='+encodeURIComponent('https://maps.app.goo.gl/Qc6wgLf23A9riPiV6'));console.log('R api',r.status,(await r.text()).slice(0,280));
