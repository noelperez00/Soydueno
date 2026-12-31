const d=await (await fetch('https://soydueno.com/api/pantallas/ariel?limite=40')).json();
console.log('R con video',d.propiedades.filter(p=>p.video).length,'de',d.total, JSON.stringify(d.propiedades.filter(p=>p.video).slice(0,4).map(p=>p.titulo)));
