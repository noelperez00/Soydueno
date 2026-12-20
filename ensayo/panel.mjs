for(const m of ['Hola, ¿qué apartamentos tienen en Santiago con cuota de menos de US$1,000 al mes?','¿Me pueden aprobar un préstamo seguro?','Quiero visitar El Valle']){
 const t0=Date.now();const r=await fetch('https://soydueno.com/api/asistente',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://soydueno.com'},body:JSON.stringify({m:[{r:'u',t:m}]})});
 console.log('R '+r.status+' '+(Date.now()-t0)+'ms «'+m+'» => '+(await r.text()).slice(0,700).replace(/\n/g,' / '))}
