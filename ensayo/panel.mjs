// Recorre el panel del dueño con datos ficticios y prueba cada botón: ¿abre algo, cambia algo o no hace nada?
import {chromium,devices} from 'playwright';import fs from 'fs';fs.mkdirSync('cap',{recursive:true});
const B='http://localhost:8787',U='https://iupuqxexefuypcypdpil.supabase.co',ID='11111111-2222-4333-8444-555555555555';
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),exp=Math.floor(Date.now()/1000)+7200;
const JWT=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:ID,aud:'authenticated',role:'authenticated',email:'prueba@example.com',exp,iat:exp-7200,session_id:'s1'})+'.firma';
const USER={id:ID,aud:'authenticated',role:'authenticated',email:'prueba@example.com',app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'};
const YO={id:ID,nombre:'Dueño Prueba',rol:'dueno',activo:true,telefono:'8095550100',creado:'2026-01-01T00:00:00Z'};
const dia=(n)=>{const d=new Date(Date.now()-n*864e5);return d.toISOString().slice(0,10)};
const EST={dias:30,de:dia(29),a:dia(0),hoy:{personas:184,interesados:23,clientes:9,visitas:4,ventas:1,vendido:162000,comision:8100,empresa:8100},antes:{personas:120,interesados:15,clientes:6,visitas:2,ventas:0,vendido:0,comision:0,empresa:0},
 serie:Array.from({length:30},(_,i)=>({d:dia(29-i),n:[3,5,8,2,9,6,4,7,11,5,6,8,3,4,10,12,6,5,7,9,4,6,8,5,7,6,9,11,8,6][i]})),
 origenes:[{o:'WhatsApp',n:80},{o:'Directo',n:60},{o:'Instagram',n:30},{o:'Google',n:14}],
 propiedades:[{id:'p1',titulo:'Torre Mirador Gurabo',zona:'Gurabo',publicada:true,personas:60,interesados:8,clientes:3,visitas:2},{id:'p3',titulo:'Torre Esmeralda Norte',zona:'La Esmeralda',publicada:true,personas:40,interesados:5,clientes:2,visitas:1},{id:'p4',titulo:'Casa Villa María',zona:'Villa María',publicada:true,personas:30,interesados:4,clientes:1,visitas:1}],
 lugares:[{c:'Santiago de los Caballeros',r:'Santiago',p:'DO',n:90},{c:'Nueva York',r:'NY',p:'US',n:30}],paises:[{p:'DO',n:120},{p:'US',n:64}],
 leads:[{id:'l1',nombre:'Ana Prueba',tel:'8095550111',correo:'',motivo:'Visita',prop:'Torre Mirador Gurabo',creado:new Date(Date.now()-36e5).toISOString(),atendida:false}],
 equipo:[{id:ID,nombre:'Dueño Prueba',rol:'dueno',activo:true,contactos:12,visitas:3,ventas:1,demora:8,vencidos:2,ultimo:new Date().toISOString(),cartera:7,ganado:8100}]};
const rpc={estadisticas:EST,semana:null,resumen_eventos:[{evento:'whatsapp_cta_click',total:12,sesiones:9,ultimos7:5},{evento:'propiedad_compartida',total:6,sesiones:5,ultimos7:2}],embudo_altas:[{paso:'Abrió el formulario',total:10},{paso:'Envió',total:4}],cuota_pendientes:[],desarrolladores_lista:{propiedades:[],desarrolladores:[],cambios:[]},sb_estado:'Sin conectar',sms_estado:'Sin conectar'};
const hm=h=>new Date(Date.now()-h*36e5).toISOString();
const INTER=[{id:1,sesion:'aaaaaaaaaaaa1',clase:'WhatsApp',propiedad_id:'p1',propiedad:'Torre Mirador Gurabo',origen:'WhatsApp',creado:hm(2),ciudad:'Santiago de los Caballeros'},{id:2,sesion:'aaaaaaaaaaaa1',clase:'Propiedad',propiedad_id:'p1',propiedad:'Torre Mirador Gurabo',origen:'WhatsApp',creado:hm(2.1),ciudad:'Santiago de los Caballeros'},{id:3,sesion:'bbbbbbbbbbbb2',clase:'Formulario',propiedad_id:'p1',propiedad:'Torre Mirador Gurabo',origen:'Instagram',creado:hm(30),ciudad:'Nueva York'},{id:4,sesion:'cccccccccccc3',clase:'Propiedad',propiedad_id:'p1',propiedad:'Torre Mirador Gurabo',origen:'Directo',creado:hm(50),ciudad:'Moca'}];
const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],locale:'es-DO',timezoneId:'America/Santo_Domingo'});
const REQ=[];await ctx.route(U+'/**',async r=>{const q=r.request();REQ.push(q.method()+' '+q.url().replace(U,'').slice(0,90));const u=new URL(q.url()),p=u.pathname,acc=q.headers()['accept']||'';
 const J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
 if(p.startsWith('/auth/v1/token'))return J({access_token:JWT,token_type:'bearer',expires_in:7200,expires_at:exp,refresh_token:'r1',user:USER});
 if(p.startsWith('/auth/v1/user'))return J(USER);
 if(p.startsWith('/auth/v1/logout'))return r.fulfill({status:204,body:''});
 if(p.startsWith('/auth/v1/'))return J({});
 if(p.startsWith('/rest/v1/rpc/')){const k=p.split('/').pop();return J(k in rpc?rpc[k]:null)}
 if(p.startsWith('/rest/v1/ajustes_internos'))return J(acc.includes('vnd.pgrst.object')?{doc:{}}:[{doc:{}}]);
 if(p.startsWith('/rest/v1/ajustes'))return J(acc.includes('vnd.pgrst.object')?{id:1,whatsapp:'18095550100'}:[{id:1,whatsapp:'18095550100'}]);
 if(p.startsWith('/rest/v1/interes'))return J(INTER);
 if(p.startsWith('/rest/v1/propiedades_internas'))return J([{propiedad_id:'p1',doc:{title:'Torre Mirador Gurabo',type:'Apartamento',zone:'Gurabo',price:105000,pub:true,status:'Disponible'},lat:null,lng:null}]);
 if(p.startsWith('/rest/v1/equipo'))return acc.includes('vnd.pgrst.object')?J(YO):J([YO]);
 if(p.startsWith('/rest/v1/')){if(acc.includes('vnd.pgrst.object'))return J({code:'PGRST116',message:'0 rows'},406);if(q.method()==='HEAD')return r.fulfill({status:200,headers:{'content-range':'0-0/0'},body:''});return J([])}
 if(p.startsWith('/storage/'))return J([]);
 if(p.startsWith('/functions/'))return J({});
 return J({})});
const g=await ctx.newPage().then(async p=>{await p.addInitScript(()=>{try{localStorage.setItem('sd-equipo','1')}catch{}});return p});const errs=[];g.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' ').replace(/\s+/g,' ').slice(0,200)));g.on('console',m=>{if(m.type()==='error'&&!/WebSocket|realtime|Failed to load resource/i.test(m.text()))errs.push('consola: '+m.text().slice(0,160))});
await g.addInitScript(()=>{window.__abre=[];window.open=(u)=>{window.__abre.push(String(u));return null}});
await g.goto(B+'/panel/');await g.waitForSelector('#e-clave');await g.fill('#e-correo','prueba@example.com');await g.fill('#e-clave','clave-de-prueba-123');await g.click('#ent form>.b');
await g.waitForSelector('#ent',{state:'hidden',timeout:20000}).catch(async()=>{console.log('R MAL no entró',await g.innerText('#ent').catch(()=>'' ));await g.screenshot({path:'cap/entrada.png'});console.log('R pedidos',REQ.slice(-15).join(' | '));console.log('R errs',errs.join(' | '))});await g.waitForTimeout(1500);
const cierra0=async()=>{await g.keyboard.press('Escape');await g.waitForTimeout(200);await g.evaluate(()=>{try{document.querySelector('#dlg').close()}catch{}})};
const T=async(n,f)=>{try{await f()}catch(e){console.log('R MAL',n,String(e.message).split('\n').filter(l=>/Timeout|intercepts|outside|visible|waiting for/.test(l)).slice(0,3).join(' / ').slice(0,300))}};
const clk=async s=>{await g.locator(s).first().click({timeout:4000});await g.waitForTimeout(700)};
const dlgT=()=>g.evaluate(()=>document.querySelector('#dlg')?.open?document.querySelector('#dt').textContent:'');
await T('hoy',async()=>{console.log('R vista inicial',await g.textContent('#tt'));console.log('R menu real',await g.evaluate(()=>[...document.querySelectorAll('#nav button')].map(b=>b.innerText.trim()).join(' · ')));
 console.log('R camino',(await g.innerText('#v-hoy .cam').catch(()=>'')).replace(/\n/g,' '));console.log('R en la cola',(await g.innerText('#v-hoy .paso').catch(()=>'')).replace(/\n/g,' | '));await g.screenshot({path:'cap/r-hoy.png',fullPage:true})});
await T('ver interesados',async()=>{await clk('#v-hoy [data-a="intL"]');console.log('R dialogo',await dlgT(),(await g.innerText('#db')).replace(/\n/g,' | ').slice(0,300));await g.screenshot({path:'cap/r-interesados.png'})});
await T('marcar atendido',async()=>{const n0=await g.locator('#db [data-a="intOk"]').count();await clk('#db [data-a="intOk"]');console.log('R atendido',n0,'->',await g.locator('#db [data-a="intOk"]').count(),await dlgT())});
await T('30 dias',async()=>{await clk('#db [data-a="intL"][data-x="30"]');console.log('R 30 dias',(await g.innerText('#ilb')).replace(/\n/g,' '))});
await T('cliente desde interesado',async()=>{await clk('#db [data-a="intC"]');console.log('R formulario',await dlgT(),await g.locator('#db [name="prop"]').inputValue().catch(()=>'?'));await g.screenshot({path:'cap/r-cliente.png'});await g.keyboard.press('Escape')});
await T('estadisticas',async()=>{await cierra0();await clk('#nav [data-x="estadisticas"]');await g.waitForTimeout(800);for(const [k,s] of [['personas','.kp [data-a="anl"]'],['interesados','.kp [data-a="intL"]'],['clientes','.kp [data-x="clientes"]'],['visitas','.kp [data-x="visitas"]'],['ventas','.kp [data-a="coms"]']]){await cierra0();await clk('#nav [data-x="estadisticas"]');await clk('#v-estadisticas '+s);console.log('R toca',k,'->',await dlgT()||await g.textContent('#tt'))}});
await T('capturas',async()=>{await cierra0();await clk('#nav [data-x="estadisticas"]');await g.waitForTimeout(800);await g.screenshot({path:'cap/r-est.png'});await clk('#nav [data-x="hoy"]');await g.screenshot({path:'cap/r-nav.png'})});
await T('ficha cliente',async()=>{await cierra0();await g.evaluate(()=>{const x=document.createElement('button');x.dataset.a='cNew';document.body.append(x);x.click();x.remove()});await g.waitForTimeout(600);await g.screenshot({path:'cap/r-nuevo.png'});await cierra0()});
await T('pendientes',async()=>{await cierra0();await clk('#nav [data-x="hoy"]');const t=await g.innerText('#v-hoy');console.log('R tarea fichas',/Fichas incompletas/.test(t));await clk('#v-hoy [data-a="pend"]');console.log('R inventario',await g.textContent('#tt'),(await g.innerText('#v-propiedades .tabs')).replace(/\n/g,' '),'|',(await g.innerText('#v-propiedades .li.who')).replace(/\n/g,' ').slice(0,160));await g.screenshot({path:'cap/r-pend.png'});await clk('#v-propiedades [data-a="prop"]');console.log('R ficha',(await g.innerText('#db')).match(/Datos pendientes[^]*?Completar|Datos pendientes · \d+/)?.[0]?.replace(/\n/g,' '));const h=await g.innerText('#db');console.log('R faltan',h.split('Datos pendientes')[1]?.slice(0,200).replace(/\n/g,' '));await g.screenshot({path:'cap/r-pend2.png'})});
await T('captacion',async()=>{await cierra0();await clk('#me');await clk('#db [data-a="capV"]');console.log('R captacion ->',await g.textContent('#tt'))});
await cierra0();await g.evaluate(()=>document.querySelector('#nav [data-x="hoy"]')?.click());await g.waitForTimeout(400);
await g.evaluate(()=>{const x=document.createElement('button');x.dataset.a='demoOn';document.body.append(x);x.click();x.remove()});await g.waitForTimeout(800);
const firma=()=>g.evaluate(()=>{const d=document.querySelector('#dlg'),t=document.querySelector('#toast'),v=document.querySelector('section:not([hidden])');return JSON.stringify({tt:document.querySelector('#tt')?.textContent,dl:d?.open?(document.querySelector('#dt')?.textContent+'|'+document.querySelector('#db')?.innerHTML.length):'',to:t?.matches?.(':popover-open')?t.textContent:'',vw:v?.id+'|'+v?.innerHTML.length,ab:window.__abre.length,h:location.hash,sy:Math.round(scrollY/50)})});
const cierra=async()=>{for(let i=0;i<4;i++){const o=await g.evaluate(()=>document.querySelector('#dlg')?.open);if(!o)break;await g.keyboard.press('Escape');await g.waitForTimeout(200);if(await g.evaluate(()=>document.querySelector('#dlg')?.open))await g.evaluate(()=>{try{document.querySelector('#dlg').close()}catch{}})}await g.evaluate(()=>{try{document.querySelector('#toast').hidePopover()}catch{}})};
const vis=async(sel)=>g.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&!e.disabled&&!e.closest('[hidden]')}).map((e,i)=>({a:e.dataset.a,id:e.dataset.id||'',x:e.dataset.x||'',t:(e.innerText||e.getAttribute('aria-label')||e.title||'').trim().replace(/\s+/g,' ').slice(0,50),i})),sel);
const VIEWS=await g.evaluate(()=>[...document.querySelectorAll('#nav [data-a="nav"]')].map(e=>({x:e.dataset.x,t:e.innerText.trim()})));
console.log('R menu',VIEWS.map(v=>v.t).join(' · '));
const NO=new Set(['out','out2','demoOff','salir','push']);const muertos=[],probados=new Set(),dialogos={};
const irA=async v=>{await cierra();await g.evaluate(x=>document.querySelector(`#nav [data-a="nav"][data-x="${x}"]`)?.click(),v);await g.waitForTimeout(500);await g.evaluate(()=>scrollTo(0,0))};
for(const v of VIEWS){await irA(v.x);await g.screenshot({path:`cap/v-${v.x}.png`,fullPage:true});
 const L=(await vis('main [data-a], section:not([hidden]) [data-a], #tb [data-a]')).filter(x=>x.a!=='nav'&&!NO.has(x.a));
 console.log('R vista',v.t,'botones',L.length);
 for(const it of L.slice(0,45)){const k=it.a+'|'+it.x;if(probados.has(k)&&!['prop','client','ase'].includes(it.a))continue;probados.add(k);
  await irA(v.x);const sel=`section:not([hidden]) [data-a="${it.a}"]${it.id?`[data-id="${it.id}"]`:''}${it.x?`[data-x="${it.x}"]`:''}`;
  const el=g.locator(sel+', #tb [data-a="'+it.a+'"]').first();if(!await el.count())continue;const f0=await firma(),ne=errs.length;
  try{await el.click({timeout:2500})}catch(e){muertos.push(`${v.t} → «${it.t}» (${it.a}): no se puede tocar`);continue}
  await g.waitForTimeout(700);const f1=await firma();
  if(f0===f1)muertos.push(`${v.t} → «${it.t}» (${it.a})`+(errs.length>ne?' ERROR: '+errs.at(-1).slice(0,230):''));
  else{const o=JSON.parse(f1);if(o.dl){const dt=o.dl.split('|')[0];if(!dialogos[dt]){dialogos[dt]=1;await g.screenshot({path:`cap/d-${Object.keys(dialogos).length}.png`});
    const L2=(await vis('#dlg [data-a]')).filter(x=>!['close','x'].includes(x.a)&&!NO.has(x.a));
    for(const i2 of L2.slice(0,25)){const k2='D|'+i2.a+'|'+i2.x;if(probados.has(k2))continue;probados.add(k2);
     const e2=g.locator(`#dlg [data-a="${i2.a}"]${i2.x?`[data-x="${i2.x}"]`:''}`).first();if(!await e2.count())continue;const a0=await firma();
     try{await e2.click({timeout:2500})}catch(er){muertos.push(`${v.t} → ${dt} → «${i2.t}» (${i2.a}): no se puede tocar · `+String(er.message).split('\n').filter(l=>/intercepts|outside|not visible|detached/.test(l)).slice(0,1).join('').slice(0,160));continue}
     await g.waitForTimeout(700);if(a0===await firma())muertos.push(`${v.t} → ${dt} → «${i2.t}» (${i2.a})`);
     await irA(v.x);await el.click({timeout:2500}).catch(()=>{});await g.waitForTimeout(500)}}}}
 }}
// La campana y la cuenta
for(const s of ['#bn','#me']){await irA(VIEWS[0].x);const e=g.locator(s).first();if(await e.count()){const f0=await firma();await e.click().catch(()=>{});await g.waitForTimeout(700);if(f0===await firma())muertos.push('Encabezado → '+s);else await g.screenshot({path:`cap/enc${s.slice(1)}.png`})}}
console.log('R dialogos',Object.keys(dialogos).join(' · '));
console.log('R SIN ACCION',muertos.length);muertos.forEach(m=>console.log('R  -',m));
console.log('R errores',errs.length);[...new Set(errs)].slice(0,20).forEach(e=>console.log('R  !',e));
await b.close();
