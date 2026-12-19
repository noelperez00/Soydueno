const a=await (await fetch('https://app.panorard.com/api/public/reference-rates')).text();console.log('R panora '+a.slice(0,400));
const b=await (await fetch('https://soydueno.com/api/tasa')).text();console.log('R soydueno '+b);
