const h=await (await fetch('https://soydueno.com/panel/',{headers:{'Cache-Control':'no-cache'}})).text();
console.log('R panel en vivo','interesados',h.includes('intP()'),'menu',h.includes("['hoy','clientes','','visitas','propiedades','estadisticas']"),'sin salto',!h.includes("go('estadisticas'),0)"));
const a=await (await fetch('https://soydueno.com/panel/app.js')).text();console.log('R app 30 dias',a.includes('2592e6'));
