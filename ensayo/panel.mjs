const r=await fetch('https://soydueno.com/privacidad');const t=await r.text();console.log('R',r.status,r.url,t.includes('Política de privacidad'),t.includes('formulario de un anuncio'));
