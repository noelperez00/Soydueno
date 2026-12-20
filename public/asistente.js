// Asistente automático de Soy Dueño. Contesta con los datos reales del sitio a través de /api/asistente.
// Cuando el cliente quiere visitar o comprar, pide nombre y WhatsApp y lo manda al panel como solicitud.
(() => {
  const SV = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    chat: SV('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
    env: SV('<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'),
    x: SV('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    ok: SV('<path d="M20 6 9 17l-5-5"/>'),
  };
  const css = `
#asb{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:60;width:52px;height:52px;border:0;border-radius:50%;background:var(--navy,#0c2f48);color:#fff;display:grid;place-items:center;box-shadow:0 6px 18px #0c2f4859;cursor:pointer;animation:asIn .4s cubic-bezier(.2,1.3,.4,1) both;transition:transform .15s}
#asb:active{transform:scale(.92)}#asb svg{width:24px;height:24px}
body:has(#mb:not([hidden])) #asb{bottom:calc(86px + env(safe-area-inset-bottom))}
body.asab #asb{display:none}
#asb{width:48px;height:48px;transition:transform .2s,opacity .2s}#asb.esc{opacity:0;transform:translateY(12px) scale(.9);pointer-events:none}
@keyframes asIn{from{opacity:0;transform:scale(.6)}}
#asw{position:fixed;inset:0;z-index:70;display:flex;align-items:flex-end;justify-content:center;background:#0c2f4833;animation:asF .2s ease-out}
#asw[hidden]{display:none}
@keyframes asF{from{opacity:0}}
.asp{display:flex;flex-direction:column;width:100%;max-width:520px;height:min(88dvh,720px);background:#fff;border-radius:16px 16px 0 0;box-shadow:0 -10px 40px #0c2f4840;animation:asU .32s cubic-bezier(.2,.9,.2,1);overflow:hidden}
@media(min-width:700px){#asw{align-items:center}.asp{border-radius:16px;height:min(80vh,720px)}}
@keyframes asU{from{transform:translateY(40px);opacity:0}}
.ash{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#e5e7eb)}
.ash .ai{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:var(--navy,#0c2f48);color:#fff;flex:none}
.ash .ai svg{width:18px;height:18px}
.ash div{flex:1;min-width:0;display:grid}
.ash b{font-size:15px;color:var(--navy,#0c2f48)}
.ash small{font-size:12px;color:var(--mut,#4b5563)}
.ash button{width:36px;height:36px;border:0;background:none;color:var(--navy,#0c2f48);display:grid;place-items:center;border-radius:8px;cursor:pointer}
.asm{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f6f8fb}
.asg{max-width:86%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-line;overflow-wrap:anywhere;animation:asM .25s ease-out both}
@keyframes asM{from{opacity:0;transform:translateY(6px)}}
.asg.a{align-self:flex-start;background:#fff;color:#1f2937;border:1px solid var(--line,#e5e7eb);border-top-left-radius:4px}
.asg.u{align-self:flex-end;background:var(--navy,#0c2f48);color:#fff;border-top-right-radius:4px}
.asg.e{align-self:flex-start;background:#fdf3e1;color:#8a4f00}
.asd{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid var(--line,#e5e7eb);border-radius:14px;border-top-left-radius:4px}
.asd i{width:7px;height:7px;border-radius:50%;background:#9aa5b1;animation:asD 1s infinite ease-in-out}
.asd i:nth-child(2){animation-delay:.15s}.asd i:nth-child(3){animation-delay:.3s}
@keyframes asD{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
.asc{align-self:flex-start;display:grid;gap:6px;width:86%}
.asc a{display:grid;grid-template-columns:56px 1fr;gap:10px;align-items:center;padding:6px;background:#fff;border:1px solid var(--line,#e5e7eb);border-radius:10px;text-decoration:none;color:inherit;animation:asM .25s ease-out both}
.asc img{width:56px;height:44px;object-fit:cover;border-radius:6px;background:#e5e7eb}
.asc b{display:block;font-size:13px;color:var(--navy,#0c2f48);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.asc small{display:block;font-size:12px;color:var(--mut,#4b5563);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.asf{align-self:flex-start;width:86%;display:grid;gap:8px;padding:12px;background:#fff;border:1px solid var(--line,#e5e7eb);border-radius:12px;animation:asM .25s ease-out both}
.asf b{font-size:13px;color:var(--navy,#0c2f48)}
.asf input{height:42px;padding:0 12px;border:1px solid var(--line,#e5e7eb);border-radius:8px;font:inherit;font-size:16px}
.asf button{height:42px;border:0;border-radius:8px;background:#145f9c;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.asf .er{margin:0;font-size:12px;color:#b42318}
.ask{display:flex;gap:6px;overflow-x:auto;padding:8px 14px 0;scrollbar-width:none}
.ask::-webkit-scrollbar{display:none}
.ask button{flex:none;height:34px;padding:0 12px;border:1px solid var(--line,#e5e7eb);border-radius:999px;background:#fff;color:var(--navy,#0c2f48);font:inherit;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer}
.asi{display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line,#e5e7eb);background:#fff}
.asi input{flex:1;min-width:0;height:44px;padding:0 14px;border:1px solid var(--line,#e5e7eb);border-radius:22px;font:inherit;font-size:16px}
.asi button{width:44px;height:44px;flex:none;border:0;border-radius:50%;background:#145f9c;color:#fff;display:grid;place-items:center;cursor:pointer}
.asi button:disabled{background:#9aa5b1}
.asl{align-self:center;font-size:11px;color:var(--mut,#4b5563);text-align:center;max-width:90%}
`;
  const H = [];           // conversación: {r:'u'|'a', t}
  let ocupado = false, abierto = false;
  const $ = (s, r = document) => r.querySelector(s);
  const X = () => window.SDX || {};
  const ES = (t) => (X().esc ? X().esc(t) : String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]));
  const actual = () => { try { return X().act?.() || null; } catch { return null; } };
  const sugerencias = () => {
    const p = actual();
    return p ? ['¿Cuánto pago al mes?', '¿Cuánto es la inicial?', 'Quiero visitarla', '¿Qué bancos me convienen?']
      : ['¿Qué hay en Santiago?', 'Cuota de menos de US$1,000', '¿Cuáles son las mejores tasas?', 'Quiero vender mi propiedad'];
  };
  function monta() {
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    const b = document.createElement('button');
    b.id = 'asb'; b.type = 'button'; b.setAttribute('aria-label', 'Abrir el asistente de Soy Dueño'); b.innerHTML = I.chat;
    b.onclick = abre; document.body.append(b);
    const w = document.createElement('div');
    w.id = 'asw'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Asistente de Soy Dueño');
    w.innerHTML = `<div class="asp"><div class="ash"><span class="ai">${I.chat}</span><div><b>Asistente Soy Dueño</b><small>Automático · responde al instante</small></div><button type="button" data-as="x" aria-label="Cerrar">${I.x}</button></div><div class="asm" id="asm" aria-live="polite"></div><div class="ask" id="ask"></div><form class="asi" id="asi"><input id="ast" autocomplete="off" enterkeyhint="send" maxlength="500" placeholder="Escriba su pregunta" aria-label="Escriba su pregunta"><button type="submit" aria-label="Enviar">${I.env}</button></form></div>`;
    document.body.append(w);
    w.addEventListener('click', (e) => {
      if (e.target === w || e.target.closest('[data-as=x]')) return cierra();
      const s = e.target.closest('[data-sg]'); if (s) return envia(s.dataset.sg);
    });
    $('#asi').addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); const t = $('#ast').value.trim(); if (t) envia(t); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto) cierra(); });
  }
  function abre() {
    abierto = true; $('#asw').hidden = false; document.body.classList.add('asab'); document.documentElement.style.overflow = 'hidden';
    if (!H.length) {
      const p = actual();
      burbuja('a', p ? `Buenas. Puedo ayudarle con ${p.title}: cuota, inicial, bancos o una visita. ¿Qué desea saber?` : 'Buenas. Puedo ayudarle a encontrar una propiedad según su cuota, el sector o el tipo, y explicarle las tasas de los bancos. ¿Qué busca?');
      const l = document.createElement('p'); l.className = 'asl'; l.textContent = 'Asistente automático. Las cuotas son estimadas; un asesor confirma los detalles.'; $('#asm').append(l);
    }
    pintaSug(); setTimeout(() => $('#ast').focus({ preventScroll: true }), 250);
  }
  function cierra() { abierto = false; $('#asw').hidden = true; document.body.classList.remove('asab'); document.documentElement.style.overflow = ''; }
  function pintaSug() { const k = $('#ask'); k.innerHTML = H.some((x) => x.r === 'u') ? '' : sugerencias().map((s) => `<button type="button" data-sg="${ES(s)}">${ES(s)}</button>`).join(''); k.hidden = !k.innerHTML; }
  function baja() { const m = $('#asm'); requestAnimationFrame(() => m.scrollTo({ top: m.scrollHeight, behavior: 'smooth' })); }
  function burbuja(r, t, guarda = true) {
    const d = document.createElement('div'); d.className = 'asg ' + r; d.textContent = t; $('#asm').append(d);
    if (guarda && r !== 'e') H.push({ r, t }); baja(); return d;
  }
  function tarjetas(ids) {
    if (!ids?.length || !X().by) return;
    const L = ids.map(X().by).filter(Boolean); if (!L.length) return;
    const c = document.createElement('div'); c.className = 'asc';
    c.innerHTML = L.map((p) => { let cu = 0; try { cu = X().cuP(p); } catch { /* sin cuota */ } const pr = +p.price ? 'Precio ' + X().usd(p.price) : 'Precio a consultar';
      return `<a href="/propiedad/${ES(p.id)}" data-asp="${ES(p.id)}"><img src="${ES(String(p.foto || '').replace(/\.jpg$/, '-m.jpg'))}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${ES(p.foto || '')}'"><span><b>${ES(p.title)}</b><small>${cu ? X().enM(cu) + ' al mes · ' : ''}${pr}</small></span></a>`; }).join('');
    c.addEventListener('click', (e) => { const a = e.target.closest('a[data-asp]'); if (!a) return; e.preventDefault(); cierra(); history.pushState(null, '', a.getAttribute('href')); dispatchEvent(new PopStateEvent('popstate')); });
    $('#asm').append(c); baja();
  }
  function contacto() {
    if ($('#asm .asf:not(.listo)')) return;
    const f = document.createElement('form'); f.className = 'asf'; f.noValidate = true;
    f.innerHTML = `<b>Un asesor le escribe por WhatsApp</b><input name="n" autocomplete="name" autocapitalize="words" placeholder="Su nombre" aria-label="Su nombre"><input name="t" type="tel" inputmode="tel" autocomplete="tel" placeholder="Su WhatsApp" aria-label="Su WhatsApp"><p class="er" hidden></p><button>Enviar</button>`;
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); e.stopPropagation(); const n = $('[name=n]', f).value.trim().replace(/\s+/g, ' '), t = $('[name=t]', f).value.replace(/\D/g, ''), er = $('.er', f);
      if (n.length < 2) { er.hidden = false; er.textContent = 'Escriba su nombre.'; return; }
      if (t.length < 10) { er.hidden = false; er.textContent = 'Escriba su WhatsApp con el código de área.'; return; }
      er.hidden = true; const b = $('button', f); b.disabled = true; b.textContent = 'Enviando…';
      const p = actual(), conv = H.slice(-8).map((x) => (x.r === 'u' ? 'Cliente: ' : 'Asistente: ') + x.t).join('\n').slice(0, 1500);
      const nom = n.split(' ').map((w, i) => (i && /^(de|del|la|las|los|el|y|e)$/i.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
      const d = { n: nom, t, Motivo: 'Pidió contacto desde el asistente', ...(p ? { Propiedad: p.title } : {}), Conversación: conv };
      let ok = false; try { ok = await X().manda(d, null); } catch { ok = false; }
      if (ok) { f.classList.add('listo'); f.innerHTML = `<b>${I.ok} Listo, ${ES(d.n.split(' ')[0])}.</b><span>Un asesor le escribirá por WhatsApp.</span>`; }
      else { b.disabled = false; b.textContent = 'Enviar'; er.hidden = false; er.textContent = 'No se pudo enviar. Revise su conexión e intente de nuevo.'; }
    });
    $('#asm').append(f); baja();
  }
  async function envia(t) {
    if (ocupado) return; ocupado = true; $('#ast').value = ''; $('#asi button').disabled = true;
    burbuja('u', t); pintaSug();
    const dots = document.createElement('div'); dots.className = 'asd'; dots.innerHTML = '<i></i><i></i><i></i>'; $('#asm').append(dots); baja();
    let r = null;
    try {
      const p = actual(), x = await fetch('/api/asistente', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ m: H.slice(-12), p: p?.id || '' }) });
      r = await x.json().catch(() => null); if (!x.ok && !r?.error) r = null;
    } catch { r = null; }
    dots.remove();
    if (r?.t) { burbuja('a', r.t); tarjetas(r.props); if (r.contacto) contacto(); }
    else burbuja('e', r?.error || 'No hay conexión. Intente de nuevo.', false);
    ocupado = false; $('#asi button').disabled = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta); else monta();
})();

// El botón se aparta mientras la persona desliza, para no tapar precios ni textos; vuelve al detenerse.
{let t=0;addEventListener('scroll',()=>{const b=document.getElementById('asb');if(!b)return;b.classList.add('esc');clearTimeout(t);t=setTimeout(()=>b.classList.remove('esc'),900)},{passive:true})}
