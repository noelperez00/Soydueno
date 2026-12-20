const r=await fetch('https://soydueno.com/cdn-cgi/trace');console.log('R trace',(await r.text()).split('\n').filter(l=>/^(loc|colo|ip)=/.test(l)).join(' '));
const g=await fetch('https://soydueno.com/api/geo');console.log('R geo',g.status,(await g.text()).slice(0,300));
