const h=await (await fetch('https://soydueno.com/panel/')).text();
console.log('R contacto_guardar:'+h.includes("contacto_guardar")+' Dueños y constructoras:'+h.includes('Dueños y constructoras')+' guarda formularios:'+h.includes("if(!SUB[f.dataset.f])return"));
