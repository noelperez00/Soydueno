// Página del desarrollador: ve sus propiedades, los datos que faltan y publica cambios al momento.
// También la usa el dueño de Soy Dueño (ve todas). Invitación: /desarrollador/#inv.LLAVE
const SBU='https://iupuqxexefuypcypdpil.supabase.co',SBK='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
const $=s=>document.querySelector(s),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),ic=n=>`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const usd=n=>'US$'+Math.round(+n||0).toLocaleString('en-US'),M=$('#m');
const fecha=d=>{if(!d)return'';const[a,m,x]=d.split('-');return`${+x} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][m-1]} de ${a}`};
let sb=null,D=null,ED=null,sucio=false;
const cliente=k=>supabase.createClient(SBU,SBK,{auth:{storageKey:k,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const aviso=(t,tipo='ok')=>{let a=$('#toast');if(!a){a=document.createElement('div');a.id='toast';a.setAttribute('role','status');document.body.append(a)}a.className=tipo;a.innerHTML=ic(tipo==='ok'?'check':'alert-circle')+esc(t);a.hidden=false;clearTimeout(a.t);a.t=setTimeout(()=>a.hidden=true,3800)};
const srv=async b=>{let r;try{r=await fetch(SBU+'/functions/v1/propietario',{method:'POST',headers:{'Content-Type':'application/json',apikey:SBK},body:JSON.stringify(b)})}catch{throw Error('No hay conexión. Intente de nuevo.')}const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'No se pudo completar. Intente de nuevo.');return d};
const carta=(t,h)=>`<div class="c p cen"><h1>${t}</h1>${h||''}</div>`;

async function arranca(){
  const h=location.hash.slice(1);if(h.startsWith('inv.'))return invita(h.slice(4));
  for(const k of['sd-panel','sd-cliente']){try{if(!localStorage.getItem(k))continue}catch{continue}const c=cliente(k),{data}=await c.auth.getSession();if(data.session){sb=c;break}}
  if(!sb)return entrar();$('#sal').hidden=false;carga();
}
// Inicio de sesión (el mismo correo y contraseña de soydueno.com).
function entrar(m=''){M.innerHTML=`<form class="c p fo" id="fe" novalidate><h1>Entrar a sus propiedades</h1><label class="f">Correo<input id="ec" type="email" inputmode="email" autocomplete="username" autocapitalize="none"></label><label class="f">Contraseña<input id="ek" type="password" autocomplete="current-password"></label><p class="err" role="alert">${esc(m)}</p><button class="b pr gr">Entrar</button></form>`;
  $('#fe').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button'),er=e.target.querySelector('.err');b.disabled=true;er.textContent='';sb=cliente('sd-cliente');const{error}=await sb.auth.signInWithPassword({email:$('#ec').value.trim(),password:$('#ek').value});if(error){b.disabled=false;er.textContent=error.status===400?'Correo o contraseña incorrectos.':'No hay conexión. Intente de nuevo.';return}$('#sal').hidden=false;carga()}}
// Invitación: código de 6 números + correo + contraseña.
function invita(ll){M.innerHTML=`<form class="c p fo" id="fi" novalidate><span class="red">${ic('building-2')}</span><h1>Cree su acceso</h1><p class="mut">Con este acceso actualiza sus propiedades en Soy Dueño: precio, disponibilidad, beneficios, fotos y videos.</p><label class="f">Código de 6 números<input id="ic" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label><label class="f">Correo<input id="iq" type="email" inputmode="email" autocomplete="username" autocapitalize="none"></label><label class="f">Contraseña, mínimo 8 caracteres<input id="ik" type="password" autocomplete="new-password" maxlength="72"></label><p class="err" role="alert"></p><button class="b pr gr">Crear acceso</button></form>`;
  $('#fi').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button'),er=e.target.querySelector('.err'),c=$('#iq').value.trim().toLowerCase(),k=$('#ik').value;er.textContent='';if(!/^\d{6}$/.test($('#ic').value.trim()))return er.textContent='Escriba el código de 6 números.';if(k.length<8)return er.textContent='La contraseña debe tener al menos 8 caracteres.';b.disabled=true;
    try{await srv({accion:'dev_cuenta',llave:ll,codigo:$('#ic').value.trim(),correo:c,clave:k});sb=cliente('sd-cliente');const{error}=await sb.auth.signInWithPassword({email:c,password:k});if(error)throw Error('Su acceso quedó creado. Entre con su correo y contraseña.');history.replaceState(null,'',location.pathname);$('#sal').hidden=false;aviso('Acceso creado.');carga()}catch(x){b.disabled=false;er.textContent=x.message}}}

async function carga(){M.innerHTML=carta('Cargando.');const{data,error}=await sb.rpc('mis_desarrollos');
  if(error){if(/permiso/i.test(error.message))return M.innerHTML=carta('Esta cuenta no tiene propiedades asignadas.','<p class="mut">Escríbale a Soy Dueño para que le asignen sus propiedades.</p><a class="b" href="/">Ir a soydueno.com</a>');return M.innerHTML=carta('No se pudo cargar.','<p class="mut">Revise su conexión e intente de nuevo.</p><button class="b" onclick="carga()">Intentar de nuevo</button>')}
  D=data;const m=location.hash.match(/^#p=([\w-]+)/);if(m&&D.propiedades.some(p=>p.id===m[1]))return editar(m[1]);lista()}

function lista(){ED=null;const L=D.propiedades,pend=L.filter(p=>p.faltan?.length).length;history.replaceState(null,'',location.pathname);
  M.innerHTML=`<div class="tit"><h1>${esc(D.desarrollador||'Propiedades')}</h1><p class="mut">${L.length} ${L.length===1?'propiedad':'propiedades'}${pend?` · <b class="am">${pend} con datos pendientes</b>`:' · Todo completo'}</p></div>`+
  (L.length?L.map(p=>`<article class="c pc"><div class="pt">${p.fotos?.[0]?`<img src="${esc(p.fotos[0])}" alt="" loading="lazy">`:`<span class="im">${ic('image')}</span>`}<div><h2>${esc(p.titulo)}</h2><p class="mut">${esc(p.zona||'')}</p><p class="num"><b>${p.consultar?'Consultar precio':usd(p.precio)}</b> <span class="ch ${p.estatus==='Disponible'?'ok':p.estatus==='Vendida'?'no':'am'}">${esc(p.estatus)}</span>${p.beneficios?.length?` <span class="ch be">${ic('gift')}${p.beneficios.length===1?'1 beneficio':p.beneficios.length+' beneficios'}</span>`:''}</p></div></div>${p.faltan?.length?`<div class="fl">${ic('alert-circle')}<span><b>Faltan:</b> ${esc(p.faltan.join(', '))}.</span></div>`:''}<div class="ft"><button class="b pr" data-ed="${esc(p.id)}">${ic('pen-line')}Actualizar</button>${p.publicada?`<a class="b" href="/propiedad/${esc(p.id)}" target="_blank" rel="noopener">${ic('eye')}Ver publicación</a>`:''}</div></article>`).join(''):carta('Todavía no tiene propiedades asignadas.'))}

const num=(k,t,v,x='')=>`<label class="f">${t}<input name="${k}" type="number" inputmode="decimal" min="0" step="any" value="${+v||''}" ${x}></label>`;
function editar(id){const p=D.propiedades.find(x=>x.id===id);if(!p)return lista();ED={...p,fotos:[...(p.fotos||[])],videos:[...(p.videos||[])],beneficios:(p.beneficios||[]).map(b=>({...b}))};sucio=false;history.replaceState(null,'',location.pathname+'#p='+id);scrollTo(0,0);
  M.innerHTML=`<div class="tit"><button class="b s" id="vo">${ic('arrow-left')}Volver</button><h1>${esc(p.titulo)}</h1><p class="mut">Los cambios se publican al guardar.</p></div>${p.faltan?.length?`<div class="fl c">${ic('alert-circle')}<span><b>Faltan:</b> ${esc(p.faltan.join(', '))}.</span></div>`:''}
  <form id="fd" novalidate>
   <section class="c"><div class="hd"><h2>Precio y disponibilidad</h2></div><div class="p g">${p.consultar?'':num('precio','Precio en US$',p.precio,'required')}<label class="f">Estado<select name="estatus">${['Disponible','Reservada','Vendida'].map(s=>`<option ${s===p.estatus?'selected':''}>${s}</option>`).join('')}</select></label></div></section>
   <section class="c"><div class="hd"><h2>Beneficios y ofertas</h2><button type="button" class="b s" id="ba">${ic('plus')}Agregar</button></div><div class="p" id="bl"></div></section>
   <section class="c"><div class="hd"><h2>Datos de la unidad</h2></div><div class="p g">${num('habitaciones','Habitaciones',p.habitaciones)}${num('banos','Baños',p.banos)}${num('parqueos','Parqueos',p.parqueos)}${num('metros','Metros cuadrados',p.metros)}<label class="f a">Descripción<textarea name="descripcion" maxlength="1500" rows="5">${esc(p.descripcion||'')}</textarea></label></div></section>
   <section class="c"><div class="hd"><h2>Fotos <span class="mut" id="fn"></span></h2><label class="b s">${ic('camera')}Agregar<input type="file" id="ff" accept="image/*" multiple class="oc"></label></div><div class="p"><div class="gf" id="fg"></div><p class="mut sm">La primera foto es la portada. Mínimo 5 fotos, de día y con el teléfono acostado.</p></div></section>
   <section class="c"><div class="hd"><h2>Videos</h2><label class="b s">${ic('video')}Agregar<input type="file" id="fv" accept="video/*" class="oc"></label></div><div class="p" id="vl"></div></section>
   <section class="c"><div class="hd"><h2>Ubicación en el mapa</h2><span class="ch ${p.lat?'ok':'am'}" id="ue">${p.lat?'Marcada':'Falta'}</span></div><div class="p g"><label class="f a">Enlace de Google Maps<input id="um" inputmode="url" placeholder="Pegue el enlace de la ubicación"></label><p class="mut sm a">Solo Soy Dueño ve el punto exacto. En la página se muestra el área aproximada.</p></div></section>
   <p class="err" role="alert"></p><div class="pie"><button class="b pr gr" id="gu">${ic('save')}Guardar y publicar</button></div>
  </form>`;
  pb();pf();pv();
  $('#vo').onclick=()=>{if(sucio&&!ED.av){ED.av=1;return aviso('Tiene cambios sin guardar. Toque «Volver» otra vez para salir sin guardar.','no')}sucio=false;carga()};
  $('#fd').oninput=()=>sucio=true;
  $('#ba').onclick=()=>{if(ED.beneficios.length>=5)return aviso('Hasta 5 beneficios.','no');ED.beneficios.push({t:'',hasta:''});pb();sucio=true;$('#bl input:last-of-type')?.focus()};
  $('#ff').onchange=e=>subeFotos([...e.target.files]).finally(()=>e.target.value='');
  $('#fv').onchange=e=>subeVideo(e.target.files[0]).finally(()=>e.target.value='');
  $('#um').onchange=ubica;
  $('#fd').onsubmit=guarda}
// Beneficios: texto y fecha de vencimiento opcional.
function pb(){$('#bl').innerHTML=ED.beneficios.length?ED.beneficios.map((b,i)=>`<div class="bn"><label class="f">Beneficio<input data-bt="${i}" value="${esc(b.t)}" maxlength="140" placeholder="Ej.: 20 % de descuento en muebles"></label><label class="f">Hasta<input data-bh="${i}" type="date" value="${esc(b.hasta)}"></label><button type="button" class="b s q" data-bx="${i}" aria-label="Quitar beneficio">${ic('trash-2')}</button></div>`).join(''):'<p class="mut sm">Sin beneficios. Agregue ofertas, bonos o descuentos; se resaltan en la página y se ocultan solos al vencer.</p>'}
document.addEventListener('input',e=>{const t=e.target;if(!ED)return;if(t.dataset.bt)ED.beneficios[+t.dataset.bt].t=t.value;if(t.dataset.bh)ED.beneficios[+t.dataset.bh].hasta=t.value});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ed],[data-bx],[data-fx],[data-f1],[data-vx]');if(!b)return;if(b.dataset.ed)return editar(b.dataset.ed);sucio=true;
  if(b.dataset.bx)ED.beneficios.splice(+b.dataset.bx,1),pb();if(b.dataset.fx)ED.fotos.splice(+b.dataset.fx,1),pf();if(b.dataset.f1){const[x]=ED.fotos.splice(+b.dataset.f1,1);ED.fotos.unshift(x);pf()}if(b.dataset.vx)ED.videos.splice(+b.dataset.vx,1),pv()});
function pf(){$('#fn').textContent=`${ED.fotos.length} de 20`;$('#fg').innerHTML=ED.fotos.map((f,i)=>`<figure><img src="${esc(f)}" alt="Foto ${i+1}" loading="lazy">${i?`<button type="button" class="fb" data-f1="${i}" aria-label="Usar de portada">Portada</button>`:'<span class="fb on">Portada</span>'}<button type="button" class="fx" data-fx="${i}" aria-label="Quitar foto">${ic('x')}</button></figure>`).join('')+`<p class="mut sm" id="fp" hidden></p>`}
function pv(){$('#vl').innerHTML=ED.videos.length?ED.videos.map((v,i)=>`<div class="vr">${ic('play')}<span>Video ${i+1}</span><a class="b s" href="${esc(v)}" target="_blank" rel="noopener">Ver</a><button type="button" class="b s q" data-vx="${i}" aria-label="Quitar video">${ic('trash-2')}</button></div>`).join(''):'<p class="mut sm">Sin videos. Un recorrido corto atrae más interesados.</p>'}
const ruta=async ext=>{const{data:{user}}=await sb.auth.getUser();return`dev/${user.id}/${crypto.randomUUID()}.${ext}`},pub=n=>sb.storage.from('fotos').getPublicUrl(n).data.publicUrl;
async function subeFotos(fs){if(ED.fotos.length+fs.length>20)return aviso('Hasta 20 fotos.','no');const p=$('#fp');p.hidden=false;
  for(const[i,f]of fs.entries()){p.textContent=`Subiendo foto ${i+1} de ${fs.length}.`;try{const b=await SUBE.foto(f),n=await ruta('jpg'),{error}=await sb.storage.from('fotos').upload(n,b,{contentType:'image/jpeg',cacheControl:'31536000'});if(error)throw Error('No se pudo subir la foto. Intente de nuevo.');ED.fotos.push(pub(n));sucio=true;pf()}catch(x){aviso(x.message,'no')}}
  aviso('Fotos listas. Toque «Guardar y publicar».')}
async function subeVideo(f){if(!f)return;if(ED.videos.length>=4)return aviso('Hasta 4 videos.','no');const l=$('#vl');try{const t=SUBE.tipo(f);if(!t)throw Error('Ese formato de video no se acepta.');const po=await SUBE.portada(f),n=await ruta(SUBE.ext(t)),{data:{session:s}}=await sb.auth.getSession();
   await sb.storage.from('fotos').upload(n.replace(/\.\w+$/,'-p.jpg'),po,{contentType:'image/jpeg',cacheControl:'31536000'});
   l.insertAdjacentHTML('beforeend','<p class="mut sm" id="va">Subiendo video: 0 %.</p>');
   await SUBE.video(f,{nombre:n,headers:{authorization:'Bearer '+s.access_token,apikey:SBK},avance:x=>{const a=$('#va');if(a)a.textContent=`Subiendo video: ${x} %.`}});
   ED.videos.push(pub(n));sucio=true;pv();aviso('Video listo. Toque «Guardar y publicar».')}catch(x){$('#va')?.remove();aviso(x.message||'No se pudo subir el video.','no')}}
// Ubicación: acepta un enlace de Google Maps o las coordenadas.
const coords=u=>{const m=u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||u.match(/[?&](?:q|query|ll|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/)||u.match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/);return m?[+m[1],+m[2]]:null};
async function ubica(){const u=$('#um').value.trim();if(!u)return;let c=coords(u);if(!c){try{const r=await fetch('/api/mapa?u='+encodeURIComponent(u)),d=await r.json();c=d.url?coords(d.url):null}catch{}}
  if(!c||c[0]<17.3||c[0]>20.1||c[1]<-72.1||c[1]>-68.2){ED.lat=null;$('#ue').className='ch am';$('#ue').textContent='Enlace no válido';return}ED.nlat=c[0];ED.nlng=c[1];sucio=true;$('#ue').className='ch ok';$('#ue').textContent='Lista para guardar'}
async function guarda(e){e.preventDefault();const f=new FormData($('#fd')),er=$('#fd .err'),b=$('#gu');er.textContent='';
  const p={estatus:f.get('estatus'),habitaciones:f.get('habitaciones'),banos:f.get('banos'),parqueos:f.get('parqueos'),metros:f.get('metros'),descripcion:f.get('descripcion'),fotos:ED.fotos,videos:ED.videos,beneficios:ED.beneficios.filter(x=>x.t.trim())};
  if(!ED.consultar){if(!(+f.get('precio')>0))return er.textContent='Escriba el precio.';p.precio=f.get('precio')}
  if(p.beneficios.some(x=>x.t.trim().length<3))return er.textContent='Revise el texto del beneficio.';
  if(ED.nlat!=null){p.lat=ED.nlat;p.lng=ED.nlng}
  b.disabled=true;const{data,error}=await sb.rpc('desarrollo_guardar',{p_id:ED.id,p});b.disabled=false;
  if(error)return er.textContent=error.code==='P0001'?error.message:'No se pudo guardar. Intente de nuevo.';
  sucio=false;aviso(data.cambios?'Cambios publicados.':'No había cambios.');const id=ED.id;const r=await sb.rpc('mis_desarrollos');if(!r.error)D=r.data;editar(id)}
$('#sal').onclick=async()=>{try{await sb?.auth.signOut()}catch{}location.href='/'};
addEventListener('beforeunload',e=>{if(sucio){e.preventDefault();e.returnValue=''}});
arranca();
