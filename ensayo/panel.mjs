import{chromium}from'playwright';import fs from'fs';
const dir='cap';fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch();let mal=0;
for(const[w,h]of[[390,844],[1280,860]]){const q=await b.newPage({viewport:{width:w,height:h}});const er=[];q.on('pageerror',e=>er.push(String(e)));q.on('response',r=>{if(r.status()>=400)er.push(r.status()+' '+r.url())});
await q.goto('https://soydueno.com/?x='+Date.now());await q.waitForTimeout(2500);const t=(await q.innerText('#v')).replace(/\n/g,' ');const ok=/Riviera Golf/.test(t)&&/Consultar precio/.test(await q.innerText('body'))&&!/180/.test(t);if(!ok)mal++;
console.log('R',ok?'BIEN':'MAL',w,t.slice(0,260),'fotos',await q.evaluate(()=>[...document.querySelectorAll('#ti img')].map(i=>i.naturalWidth).join()),er.join('|'));await q.screenshot({path:dir+'/vivo_'+w+'.png'});await q.close()}
const K='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn',r=await fetch('https://iupuqxexefuypcypdpil.supabase.co/rest/v1/propiedades?select=id,precio',{headers:{apikey:K}});console.log('R nota precio expuesto',await r.text());const z=await fetch('https://iupuqxexefuypcypdpil.supabase.co/rest/v1/propiedades_internas?select=*',{headers:{apikey:K}});console.log('R nota datos internos',z.status,(await z.text()).slice(0,80));
console.log('R TOTAL fallos',mal);await b.close();process.exit(mal?1:0)
