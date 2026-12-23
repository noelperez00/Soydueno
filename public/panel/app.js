// Entrada, permisos y conexión del panel con la base de Soy Dueño.
{
const U='https://iupuqxexefuypcypdpil.supabase.co',K='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
const sb=supabase.createClient(U,K,{auth:{storageKey:'sd-panel',detectSessionInUrl:false}});
const $=s=>document.querySelector(s),ph=p=>{const d=String(p||'').replace(/\D/g,'');return d.length===10?'1'+d:d};
let abrir;const listo=new Promise(r=>abrir=r);
const SD=window.SD={sb,yo:null,equipo:[],est:{},dueno:()=>SD.yo?.rol==='dueno',
 quien:id=>SD.equipo.find(x=>x.id===id)?.nombre||'',
 async traeEquipo(){const{data,error}=await sb.from('equipo').select('*').order('creado');if(error)throw error;SD.equipo=data},
 async salir(){try{const r=await navigator.serviceWorker?.getRegistration(),s=await r?.pushManager?.getSubscription();if(s){await sb.from('dispositivos').delete().eq('punto',s.endpoint);await s.unsubscribe()}}catch{}INA.borra();await sb.auth.signOut({scope:'local'});location.reload()},
 async avisos(){ // Devuelve 'ok', 'iphone', 'no' o 'negado'.
  if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window))return /iPhone|iPad/.test(navigator.userAgent)?'iphone':'no';
  if(await Notification.requestPermission()!=='granted')return'negado';
  const r=await navigator.serviceWorker.register('/panel/sw.js',{scope:'/panel/'});await navigator.serviceWorker.ready;
  const{data,error}=await sb.functions.invoke('avisar',{body:{accion:'llave'}});if(error)throw error;
  const b=atob(data.llave.replace(/-/g,'+').replace(/_/g,'/')),s=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(b,c=>c.charCodeAt(0))});
  const e=(await sb.from('dispositivos').insert({punto:s.endpoint,llaves:s.toJSON().keys})).error;if(e&&e.code!=='23505')throw e;
  await sb.functions.invoke('avisar',{body:{accion:'prueba'}});return'ok'}};

// Entrada
const campo=(n,l,x)=>{const c=`<label class="f">${l}<input name="${n}" id="e-${n}" required ${x}></label>`;return/password/.test(x)?`<div class="cl">${c}<button type="button" data-ver="e-${n}" aria-label="Ver la clave">Ver</button></div>`:c};
$('#ent form').addEventListener('click',e=>{const b=e.target.closest('[data-ver]');if(!b)return;const i=$('#'+b.dataset.ver),v=i.type==='password';i.type=v?'text':'password';b.textContent=v?'Ocultar':'Ver';b.setAttribute('aria-label',v?'Ocultar la clave':'Ver la clave')});
const pinta=(t,h,b)=>{$('#ent form').innerHTML=`<h1>${t}</h1>${h}<p class="err" role="alert"></p><button class="b p">${b}</button><a href="/" class="vlv" style="display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin-top:8px;color:#145f9c;font-weight:600;font-size:15px;text-decoration:none"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>Volver a la página</a>`;$('#ent').hidden=false;$('#ent input')?.focus()};
const falla=t=>{$('#ent .err').textContent=t;$('#ent .b').disabled=false};
const entra=()=>pinta('Entrar al panel',campo('correo','Correo','type="email" autocomplete="username" autocapitalize="none"')+campo('clave','Clave','type="password" autocomplete="current-password"')+'<small>Si olvidó su clave, pida un enlace nuevo a la administración.</small>','Entrar');
const llama=b=>fetch(U+'/functions/v1/acceso',{method:'POST',headers:{'Content-Type':'application/json',apikey:K},body:JSON.stringify(b)}).then(async r=>({ok:r.ok,d:await r.json().catch(()=>({}))}));
// Cierre por inactividad: 30 minutos sin tocar el panel cierran la sesión en este equipo. Un minuto antes avisa.
const INA={LIM:30*60e3,AV:60e3,K:'sd-panel-act',u:0,t:0,b:null,
 lee(){try{return+localStorage.getItem(this.K)||this.u}catch{return this.u}},
 marca(f){const n=Date.now();if(!f&&n-this.u<1e4)return;this.u=n;try{localStorage.setItem(this.K,String(n))}catch{}if(this.b){this.b.remove();this.b=null}},
 borra(){try{localStorage.removeItem(this.K)}catch{}},
 vencida(){const l=this.lee();return l>0&&Date.now()-l>this.LIM},
 async cierra(){clearInterval(this.t);this.borra();try{await sb.auth.signOut({scope:'local'})}catch{}try{sessionStorage.setItem('sd-ina','1')}catch{}location.reload()},
 aviso(s){if(!this.b){const b=document.createElement('div');b.setAttribute('role','alert');b.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9999;display:flex;align-items:center;gap:12px;max-width:520px;margin:0 auto;padding:12px 14px;border-radius:12px;background:#0c2f48;color:#fff;font:inherit;font-size:14px;box-shadow:0 10px 30px rgba(12,47,72,.3)';b.innerHTML='<span style="flex:1">Su sesión se cerrará en <b class="num"></b> s por inactividad.</span><button type="button" style="min-height:44px;padding:0 14px;border:0;border-radius:10px;background:#fff;color:#0c2f48;font:inherit;font-weight:700">Seguir conectado</button>';b.querySelector('button').onclick=()=>this.marca(1);document.body.append(b);this.b=b}this.b.querySelector('b').textContent=s},
 revisa(){if(!SD.yo)return;const r=this.LIM-(Date.now()-this.lee());if(r<=0)return this.cierra();if(r<=this.AV)this.aviso(Math.ceil(r/1e3));else if(this.b){this.b.remove();this.b=null}},
 vigila(){if(this.t)return;const m=()=>this.marca();for(const e of['pointerdown','keydown','wheel','touchstart','scroll'])addEventListener(e,m,{passive:true,capture:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.revisa()});addEventListener('pageshow',()=>this.revisa());addEventListener('storage',e=>{if(e.key===this.K&&this.b){this.b.remove();this.b=null}});this.t=setInterval(()=>this.revisa(),1e3)}};
let inv=null;
async function dentro(){
 const{data:{session}}=await sb.auth.getSession();if(!session)return entra();
 if(INA.vencida()){await sb.auth.signOut({scope:'local'});INA.borra();entra();return falla('Su sesión se cerró por inactividad. Entre de nuevo.')}
 const{data,error}=await sb.from('equipo').select('*').eq('id',session.user.id).maybeSingle();
 if(error){entra();return falla('No hay conexión. Intente de nuevo.')}
 if(!data){try{sb.auth.stopAutoRefresh()}catch{}try{const v=localStorage.getItem('sd-panel');if(v){localStorage.setItem('sd-cliente',v);localStorage.removeItem('sd-panel')}}catch{}location.href='/?cuenta=1';return}
 if(!data.activo){await sb.auth.signOut({scope:'local'});entra();return falla('Su acceso no está activo.')}
 SD.yo=data;INA.marca(1);INA.vigila();try{await SD.traeEquipo()}catch{SD.equipo=[data]}
 document.body.classList.toggle('vend',!SD.dueno());try{localStorage.setItem('sd-equipo','1')}catch{}sb.auth.getSession().then(({data})=>{const k=data?.session?.access_token;if(k)fetch('/api/equipo',{method:'POST',keepalive:true,headers:{Authorization:'Bearer '+k}}).catch(()=>{})});$('#ent').hidden=true;abrir();if(SD.dueno())sb.channel('v-equipo').on('postgres_changes',{event:'*',schema:'public',table:'equipo'},()=>SD.traeEquipo().catch(()=>{})).subscribe()}
$('#ent form').addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const f=e.target,d=Object.fromEntries(new FormData(f));f.querySelector('.b').disabled=true;$('#ent .err').textContent='';
 try{
  if(inv){if(d.clave.length<10)return falla('La clave debe tener al menos 10 caracteres.');if(d.clave!==d.otra)return falla('Las claves no coinciden.');
   const r=await llama({enlace:inv.t,accion:'usar',correo:d.correo,clave:d.clave});if(!r.ok)return falla(r.d.error||'No se pudo crear el acceso.');
   history.replaceState(null,'',location.pathname);inv=null;d.correo=r.d.correo}
  const{error}=await sb.auth.signInWithPassword({email:d.correo.trim(),password:d.clave});
  if(error)return falla(error.status===400?'Correo o clave incorrectos.':'No hay conexión. Intente de nuevo.');
  INA.marca(1);await dentro()}catch{falla('No hay conexión. Intente de nuevo.')}});
(async()=>{const t=(location.hash.match(/^#acceso=([\w-]+)$/)||[])[1];
 if(t){const r=await llama({enlace:t,accion:'ver'}).catch(()=>({d:{}}));if(r.ok){await sb.auth.signOut({scope:'local'});inv={t,...r.d};const h=document.createElement('i');h.textContent=inv.nombre;
   return pinta(inv.clase==='nuevo'?'Cree su acceso':'Cambie su clave',`<p>Hola, ${h.innerHTML}.</p>`+(inv.clase==='nuevo'?campo('correo','Su correo','type="email" autocomplete="username" autocapitalize="none"'):'')+campo('clave','Clave, mínimo 10 caracteres','type="password" autocomplete="new-password" minlength="10"')+campo('otra','Repita la clave','type="password" autocomplete="new-password" minlength="10"'),inv.clase==='nuevo'?'Crear acceso':'Guardar clave')}
  history.replaceState(null,'',location.pathname);entra();return falla(r.d?.error||'No hay conexión. Intente de nuevo.')}
 await dentro()})();
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&SD.yo)location.reload()});
try{if(sessionStorage.getItem('sd-ina')){sessionStorage.removeItem('sd-ina');setTimeout(()=>{if(!SD.yo&&document.querySelector('#ent .err'))falla('Su sesión se cerró por inactividad. Entre de nuevo.')},400)}}catch{}

// Datos: misma forma que usa la plataforma, guardados en la base con permisos por persona.
const todo=async q=>{let o=[],i=0;for(;;){const{data,error}=await q().range(i,i+999);if(error)throw error;o=o.concat(data);if(data.length<1000)return o;i+=1000}};
const uno=async q=>{const{data,error}=await q;if(error)throw error;return data};
const L={
 clients:async()=>(await todo(()=>sb.from('clientes').select('id,asesor,propio,doc').order('id'))).map(r=>[r.id,{...r.doc,asesor:r.asesor||'',propio:r.propio}]),
 visits:async()=>(await todo(()=>sb.from('visitas').select('id,doc').order('id'))).map(r=>[r.id,r.doc]),
 properties:async()=>SD.dueno()?(await todo(()=>sb.from('propiedades_internas').select('propiedad_id,doc,lat,lng').order('propiedad_id'))).map(r=>[r.propiedad_id,{...r.doc,...(r.lat!=null?{lat:+r.lat,lng:+r.lng}:{lat:null,lng:null})}]):(await todo(()=>sb.from('propiedades').select('*').order('id'))).map(r=>[r.id,{title:r.titulo,type:r.tipo,zone:r.zona,prov:r.provincia,city:r.ciudad,sector:r.sector,lat:r.lat==null?null:+r.lat,lng:r.lng==null?null:+r.lng,star:r.destacada,use:r.uso,price:+r.precio,beds:r.habitaciones,baths:+r.banos,park:r.parqueos,m2:+r.metros,rent:+r.alquiler,status:r.estatus,estado:r.estado,entrega:r.entrega,avance:r.avance,desc:r.descripcion,amen:r.amenidades,pics:r.fotos,vids:r.videos,auth:r.autorizada,pub:r.publicada,tit:r.titulo_revisado,per:r.permisos,fid:r.fideicomiso,...(r.plan?{ini:r.plan.firma+r.plan.obra,mon:r.plan.meses,firma:r.plan.firma,reserva:r.plan.reserva}:{})}]),
 settings:async()=>{const a=await uno(sb.from('ajustes').select('*').eq('id',1).single()),i=SD.dueno()?(await uno(sb.from('ajustes_internos').select('doc').eq('id',1).single())).doc:{},w=a.whatsapp;return[['main',{co:'Soy Dueño',comm:5,wa:w.length===11&&w[0]==='1'?w.slice(1).replace(/(...)(...)(....)/,'$1-$2-$3'):w,...i,tasaT:a.tasa_tipo,agent:SD.yo.nombre}]]},
 inter:async()=>SD.dueno()?(await uno(sb.from('interes').select('*').neq('clase','Vista').gte('creado',new Date(Date.now()-2592e6).toISOString()).order('creado',{ascending:false}).limit(1000))).map(r=>['i'+r.id,r]):[],
 contr:async()=>SD.dueno()?(await todo(()=>sb.from('contratos').select('id,numero,propiedad_id,tipo,dias,comision,precio,moneda,propietario,telefono,llave,estado,vence,abierto,firmado,fin,creado').eq('prueba',false).order('creado',{ascending:false}))).map(r=>[r.id,r]):[],
 alta:async()=>{if(!SD.dueno())return[];const{data,error}=await sb.from('altas').select('id,llave,nombre,telefono,tipo,dias,comision,propiedad_id,contrato_id,creado,vence,abierto,codigo,intentos,correo,llamar').eq('prueba',false).is('contrato_id',null).order('creado',{ascending:false}).limit(500);if(error&&!['PGRST205','42P01'].includes(error.code))throw error;return(data||[]).map(r=>[r.id,r])},
 capt:async()=>SD.dueno()?(await todo(()=>sb.from('captacion').select('id,doc').order('id'))).map(r=>[r.id,r.doc]):[],
 pres:async()=>SD.dueno()?(await todo(()=>sb.from('presentaciones').select('*').order('id'))).map(r=>[r.id,r]):[],
 com:async()=>{if(SD.dueno())return(await todo(()=>sb.from('comisiones').select('*').order('cobrada',{ascending:false}))).map(r=>[r.id,r]);const d=await uno(sb.rpc('mis_comisiones'));SD.est=Object.fromEntries(d.est.map(x=>[x.id,+x.monto]));return d.cob.map(r=>[r.id,r])},
 sem:async()=>{const{data,error}=await sb.rpc('semana');if(error&&error.code!=='PGRST202')throw error;return data?[['s',data]]:[]},
 solic:async()=>SD.dueno()?(await todo(()=>sb.from('solicitudes').select('*').eq('clase','Vender').eq('atendida',false).order('creado',{ascending:false}))).map(r=>[r.id,r]):[]};
const TB={clients:'clientes',visits:'visitas',properties:'propiedades',settings:'ajustes',solic:'solicitudes',com:'comisiones',inter:'interes',contr:'contratos',capt:'captacion',pres:'presentaciones',sem:'equipo',alta:'altas'},VI={};
const db={collection:k=>({onSnapshot(cb,err){let ok=false,t,vistos=null;
  const lee=async()=>{try{const r=await L[k]();if(ok&&['clients','visits','capt','com','properties','settings'].includes(k))VI.sem?.();if(k==='clients'){const n=vistos&&r.filter(([id,d])=>!vistos.has(id)&&d.src==='Página web'&&id[0]==='w');vistos=new Set(r.map(x=>x[0]));if(n?.length)setTimeout(()=>SD.nueva?.(n[0]),50)}if(k==='inter'){const n=vistos&&r.filter(([id])=>!vistos.has(id));vistos=new Set(r.map(x=>x[0]));if(n?.length)setTimeout(()=>SD.interes?.(n[0][1]),50)}ok=true;cb({docs:r.map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}})}catch(e){if(!ok)err(e)}};
  VI[k]=()=>{clearTimeout(t);t=setTimeout(lee,200)};lee();
  sb.channel('v-'+k).on('postgres_changes',{event:'*',schema:'public',table:TB[k]},()=>{VI[k]();if(!SD.dueno()&&(k==='clients'||k==='properties'))VI.com?.()}).subscribe()}}),
 doc:p=>{const i=p.indexOf('/'),k=p.slice(0,i),id=p.slice(i+1);return{
  async set(b){
   if(k==='clients'){const{asesor,propio,...doc}=b;if(!SD.dueno())setTimeout(()=>VI.com?.(),600);await uno(sb.from('clientes').upsert({id,asesor:SD.dueno()?asesor||null:SD.yo.id,telefono:ph(b.phone),doc,...(SD.dueno()?{propio:!!propio}:{}),actualizado:new Date().toISOString()}))}
   if(k==='visits')await uno(sb.from('visitas').upsert({id,cliente_id:b.client,doc:b,actualizado:new Date().toISOString()}));
   if(k==='properties'){const{_u,...doc}=b;await uno(sb.rpc('guardar_propiedad',{p_id:id,p:{...doc,fotos:doc.pics||[],unidades:_u||[],plan:+doc.ini>0?{reserva:+doc.reserva||0,firma:+doc.firma||0,obra:doc.ini-(+doc.firma||0),meses:+doc.mon||0}:null},interno:doc}))}
   if(k==='settings'){const{agent,...doc}=b;await uno(sb.rpc('guardar_ajustes',{p:{...doc,wa:ph(doc.wa)===''?'':doc.wa,tasaT:doc.tasaT}}));if(agent&&agent!==SD.yo.nombre){await uno(sb.from('equipo').update({nombre:agent}).eq('id',SD.yo.id));SD.yo.nombre=agent;await SD.traeEquipo()}}
   if(k==='capt')await uno(sb.from('captacion').upsert({id,telefono:ph(b.phone),enlace:b.link||'',doc:b,actualizado:new Date().toISOString()}));
   if(k==='solic')await uno(sb.from('solicitudes').update({atendida:true}).eq('id',id))},
  async delete(){await uno(sb.from(TB[k]).delete().eq('id',id))}}}};
const refresca=()=>{if(document.visibilityState==='visible'&&SD.yo)for(const k in VI)VI[k]()};document.addEventListener('visibilitychange',refresca);addEventListener('online',refresca);
const chica=b=>SUBE.foto(b,{max:800,min:0,tope:400000});
const assets={async upload(b){const u=crypto.randomUUID(),n=u+'.jpg',op={contentType:'image/jpeg',cacheControl:'31536000'},{error}=await sb.storage.from('fotos').upload(n,b,op);if(error)throw Error('No se pudo subir la foto.');try{await sb.storage.from('fotos').upload(u+'-m.jpg',await chica(b),op)}catch{}return{id:sb.storage.from('fotos').getPublicUrl(n).data.publicUrl}}};
SD.fotos=async L=>{const o=[];for(const n of L||[]){const{data,error}=await sb.storage.from('expedientes').download(n);if(error)throw error;o.push((await assets.upload(new Blob([data],{type:'image/jpeg'}))).id)}return o};
SD.sube=async(b,r)=>{const n=`captacion/${r}/${crypto.randomUUID()}.jpg`,{error}=await sb.storage.from('expedientes').upload(n,b,{contentType:'image/jpeg'});if(error)throw Error('No se pudo subir la foto.');return n};
SD.video=async(f,avance)=>{const po=await SUBE.portada(f),u=crypto.randomUUID(),n=u+'.'+SUBE.ext(SUBE.tipo(f)),{data:{session:z}}=await sb.auth.getSession();await SUBE.video(f,{nombre:n,avance,headers:{authorization:'Bearer '+z.access_token,apikey:K}});const{error}=await sb.storage.from('fotos').upload(u+'-p.jpg',po,{contentType:'image/jpeg',cacheControl:'31536000'});if(error)throw Error('No se pudo subir el video. Intente de nuevo.');return sb.storage.from('fotos').getPublicUrl(n).data.publicUrl};
SD.doc=async f=>{if(f.size>25*1048576)throw Error('El documento pesa más de 25 MB.');const n=`propiedad/${crypto.randomUUID()}.pdf`,{error}=await sb.storage.from('expedientes').upload(n,f,{contentType:'application/pdf'});if(error)throw Error('No se pudo subir el documento.');return n};
SD.ver=async n=>(await uno(sb.storage.from('expedientes').createSignedUrl(n,300))).signedUrl;
window.claude={use:async n=>{await listo;return n==='db'?db:n==='assets'&&SD.dueno()?assets:null}};
}
