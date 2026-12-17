// Ubicaciones de República Dominicana y campo con autocompletado. Lo usan el panel y la página del propietario.
{
const P={{P}},S={{S}};
const lim=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const T=[];for(const p in P){T.push({p,k:lim(p),t:p,d:'Provincia'});for(const c of P[p]){T.push({p,c,k:lim(c),t:c,d:c===p?'Ciudad':p});for(const s of S[c]||[])T.push({p,c,s,k:lim(s),t:s,d:c===p?c:c+', '+p})}}
// Busca por comienzo de palabra. «gurabo santiago» también encuentra.
const busca=(q,todo)=>{const w=lim(q).split(' ').filter(Boolean);if(!w.length)return[];const A=[];for(const x of T){if(!todo&&!x.c)continue;const h=x.k+' '+lim(x.d);if(!w.every(a=>(' '+h).includes(' '+a)))continue;A.push([x.k===lim(q)?0:x.k.startsWith(w[0])?1:(' '+x.k).includes(' '+w[0])?2:3,x])}return A.sort((a,b)=>a[0]-b[0]||(a[1].s?1:0)-(b[1].s?1:0)||a[1].t.localeCompare(b[1].t,'es')).slice(0,7).map(x=>x[1])};
const zona=(s,c)=>!c?s:c==='Santiago'?s||c:!s||s===c?c:s+', '+c;
const est=document.createElement('style');est.textContent='.lug{position:relative;display:block}.lug ul{position:absolute;z-index:60;left:0;right:0;top:calc(100% + 4px);margin:0;padding:4px;list-style:none;background:#fff;border:1px solid #c6d0da;border-radius:8px;box-shadow:0 10px 28px #0c2f4833;max-height:264px;overflow:auto}.lug li{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:42px;padding:4px 10px;border-radius:5px;cursor:pointer;font-size:15px;font-weight:600;color:#0c2f48;line-height:1.25}.lug li small{font-size:13px;font-weight:400;color:#4b5563;text-align:right}.lug li[aria-selected=true],.lug li:hover{background:#eaf2fa}';document.head.append(est);
let n=0;
function campo(i,elige,todo,fuente){if(i.dataset.ya)return;i.dataset.ya=1;i.removeAttribute('list');const w=document.createElement('span'),u=document.createElement('ul'),id='lug'+ ++n;w.className='lug';i.replaceWith(w);w.append(i,u);u.hidden=true;u.id=id;u.setAttribute('role','listbox');for(const[a,b]of Object.entries({role:'combobox','aria-autocomplete':'list','aria-expanded':'false','aria-controls':id,autocomplete:'off',autocapitalize:'words',spellcheck:'false'}))i.setAttribute(a,b);
 let L=[],k=-1;const cierra=()=>{u.hidden=true;k=-1;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')},marca=()=>[...u.children].forEach((e,j)=>{e.setAttribute('aria-selected',j===k);if(j===k){e.scrollIntoView({block:'nearest'});i.setAttribute('aria-activedescendant',e.id)}}),toma=x=>{cierra();elige(x);i.dispatchEvent(new Event('change',{bubbles:true}));i.dispatchEvent(new Event('input',{bubbles:true}));cierra()};
 i.addEventListener('input',e=>{if(!e.isTrusted&&!e.detail&&document.activeElement!==i)return cierra();L=fuente?fuente(i.value):busca(i.value,todo);k=-1;u.innerHTML=L.map((x,j)=>`<li role="option" id="${id}-${j}" data-j="${j}" aria-selected="false"><span>${esc(x.t)}</span><small>${esc(x.d)}</small></li>`).join('');u.hidden=!L.length;i.setAttribute('aria-expanded',String(!!L.length))});
 i.addEventListener('keydown',e=>{if(u.hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();k=(k+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;marca()}else if(e.key==='Enter'&&k>=0){e.preventDefault();toma(L[k])}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cierra()}else if(e.key==='Tab')cierra()});
 u.addEventListener('pointerdown',e=>e.preventDefault());u.addEventListener('click',e=>{e.preventDefault();const l=e.target.closest('li');if(l)toma(L[+l.dataset.j])});i.addEventListener('blur',()=>setTimeout(cierra,120))}
const ops=(a,v,t)=>`<option value="">${t}</option>`+a.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
window.LUG={P,S,busca,campo,zona,limpia:lim,prov:Object.keys(P).sort((a,b)=>a.localeCompare(b,'es')),
 // Sector, provincia y ciudad enlazados: al elegir un sector se llenan los otros dos.
 monta(f,v={}){const s=f.querySelector('[name=sector]'),p=f.querySelector('[name=provincia]'),c=f.querySelector('[name=ciudad]');if(!s||!p||!c||s.dataset.ya)return;
  const pon=(x,y)=>{p.innerHTML=ops(LUG.prov,x,'Elija');const a=[...(P[x]||[])].sort((a,b)=>a.localeCompare(b,'es'));c.innerHTML=ops(a,y,x?'Elija':'Primero la provincia');c.disabled=!x;if(a.length===1)c.value=a[0]};pon(v.provincia||'',v.ciudad||'');
  p.addEventListener('change',()=>pon(p.value,''));campo(s,x=>{s.value=x.s||'';pon(x.p,x.c)});
  s.addEventListener('blur',()=>{const q=lim(s.value);if(!q||c.value&&p.value)return;const m=T.filter(x=>x.k===q&&x.c);const z=m.filter(x=>x.s).length?m.filter(x=>x.s):m;if(z.length===1){s.value=z[0].s||'';pon(z[0].p,z[0].c);s.dispatchEvent(new Event('change',{bubbles:true}))}})},
 // Un solo campo de texto, para la zona que busca un cliente.
 texto(i){if(i)campo(i,x=>{i.value=x.s||x.c||x.p},true)}};
}
