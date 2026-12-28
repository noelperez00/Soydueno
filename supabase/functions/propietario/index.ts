// Contratos con propietarios: abrir, completar, firmar e informe. La llave privada del enlace identifica el contrato.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { prueba, crea, cambiaClave } from './cuentas.ts';
import { contrato, numero } from './contrato.js';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const ORI = ['https://soydueno.com', 'https://www.soydueno.com'];
const sha = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const tx = (v: unknown, n = 120) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const may = (t: string) => t ? t[0].toUpperCase() + t.slice(1) : t;
const nom = (t: string) => t.split(' ').map((p) => /^(de|del|la|las|los|y)$/i.test(p) ? p.toLowerCase() : may(p)).join(' ').replace(/^./, (x) => x.toUpperCase());
const cedula = (c: string) => { if (!/^\d{11}$/.test(c)) return false; let s = 0; for (let i = 0; i < 10; i++) { const n = +c[i] * (i % 2 ? 2 : 1); s += n > 9 ? n - 9 : n; } return (10 - s % 10) % 10 === +c[10]; };
const CIVIL = ['Soltero(a)', 'Casado(a) en comunidad de bienes', 'Casado(a) con separación de bienes', 'Divorciado(a)', 'Viudo(a)', 'Unión libre'], CAL = ['Propietario(a)', 'Copropietario(a)', 'Apoderado(a) del propietario', 'Representante de la empresa propietaria'];
const TIPOS = ['Apartamento', 'Casa', 'Villa', 'Solar', 'Local'], ESTADOS = ['Lista', 'En construcción', 'En planos'], AMEN = ['Ascensor', 'Parqueo techado', 'Piscina', 'Gimnasio', 'Terraza común', 'Área infantil', 'Salón de eventos', 'Planta eléctrica', 'Cámaras de seguridad', 'Portón eléctrico', 'Gas común', 'Cisterna', 'Patio', 'Marquesina'];
class Aviso extends Error { constructor(m: string, public s = 400) { super(m); } }
const doc = (tipo: string, n: string) => {
  if (tipo === 'Cédula') { const c = n.replace(/\D/g, ''); if (!cedula(c)) throw new Aviso('Revise el número de cédula.'); return c.replace(/(\d{3})(\d{7})(\d)/, '$1-$2-$3'); }
  const p = n.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (p.length < 6 || p.length > 15) throw new Aviso('Revise el número de pasaporte.'); return p;
};
const jpg = (b: unknown, max = 5_500_000) => {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b ?? '')); if (!m || m[1].length > max) throw new Aviso('La foto no es válida.');
  const r = Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)); if (r[0] !== 0xff || r[1] !== 0xd8) throw new Aviso('La foto no es válida.'); return r;
};
const rpc = async (f: string, a: Record<string, unknown>) => { const { data, error } = await sb.rpc(f, a); if (error) throw new Aviso(error.code === 'P0001' ? error.message : 'No se pudo guardar. Intente de nuevo.', error.code === 'P0001' ? 400 : 500); return data; };
// Telnyx Verify. La llave vive solo como secreto del servidor; el perfil se crea una vez con la acción «preparar».
let TX = Deno.env.get('TELNYX_API_KEY') ?? '';
const carga = async () => { const { data } = await sb.rpc('clave_sms'); if (data) TX = data; };
const telnyx = async (ruta: string, body: unknown) => {
  const r = await fetch('https://api.telnyx.com/v2' + ruta, { method: 'POST', headers: { Authorization: 'Bearer ' + TX, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) console.error('telnyx', ruta.split('/')[1], r.status, JSON.stringify((d.errors ?? []).map((e: { code: string; title: string; detail?: string }) => [e.code, e.title, e.detail])).slice(0, 400));
  return { ok: r.ok, estado: r.status, d };
};
const perfil = async () => { if (!TX) await carga(); return TX ? (await sb.from('llaves').select('valor').eq('nombre', 'telnyx_perfil').maybeSingle()).data?.valor ?? '' : ''; };
// El código por SMS solo se exige cuando ya se comprobó que los mensajes llegan («sms_activo»).
const exige = async () => (await sb.from('llaves').select('valor').eq('nombre', 'sms_activo').maybeSingle()).data?.valor === 'si' ? await perfil() : '';
const tapa = (c: string) => c ? c.replace(/^(.).*?(@.*)$/, '$1***$2') : '';
const mail = (v: unknown) => { const c = tx(v, 120).toLowerCase(); if (c && !/^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(c)) throw new Aviso('Revise el correo.'); return c; };
const LL = /^[A-Za-z0-9_-]{40,60}$/;
// Cuentas de clientes con correo y contraseña. La contraseña solo la ve el servicio de acceso.
const clave_ = (v: unknown) => { const k = String(v ?? ''); if (k.length < 8) throw new Aviso('La contraseña debe tener al menos 8 caracteres.'); if (k.length > 72) throw new Aviso('La contraseña es demasiado larga.'); return k; };
const pruebaClave = (c: string, k: string) => prueba(c, k), creaUsuario = async (c: string, k: string) => { const r = await crea(sb, c, k); if (!r.id) throw new Aviso(r.error ?? 'No se pudo crear la cuenta. Intente de nuevo.'); return r.id; };
const usuarioDe = async (correo: string) => (await rpc('usuario_por_correo', { p_correo: correo })) as string | null;

Deno.serve(async (req) => {
  const o = req.headers.get('Origin') ?? '';
  const h: Record<string, string> = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (ORI.includes(o)) { h['Access-Control-Allow-Origin'] = o; h['Access-Control-Allow-Headers'] = 'content-type, apikey'; h['Access-Control-Allow-Methods'] = 'POST'; }
  const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return out({ error: 'Método no permitido.' }, 405);
  try {
    const raw = await req.text(); if (raw.length > 7_000_000) throw new Aviso('La foto es demasiado grande.', 413);
    let d; try { d = JSON.parse(raw); } catch { throw new Aviso('Datos no válidos.'); }
    const ip = tx((req.headers.get('x-forwarded-for') ?? '').split(',')[0], 45), eq = tx(req.headers.get('user-agent'), 250);

    // Comprador nuevo: crea su cuenta con correo y contraseña.
    if (d.accion === 'registro') {
      if (d.autoriza !== true) throw new Aviso('Marque la autorización para poder responderle.');
      const nombre = nom(tx(d.nombre, 80)), tel = String(d.telefono ?? '').replace(/\D/g, ''), correo = mail(d.correo), clave = clave_(d.clave);
      if (nombre.length < 3) throw new Aviso('Escriba su nombre completo.'); if (tel.length < 10 || tel.length > 15) throw new Aviso('Escriba su WhatsApp con código de área.'); if (!correo) throw new Aviso('Escriba su correo.');
      const { count } = await sb.from('cuentas').select('id', { count: 'exact', head: true }).gte('creado', new Date(Date.now() - 36e5).toISOString()); if ((count ?? 0) >= 60) throw new Aviso('Hay muchas solicitudes en este momento. Intente en unos minutos.', 429);
      if (await usuarioDe(correo)) throw new Aviso('Ese correo ya tiene una cuenta. Inicie sesión o use «¿Olvidó su contraseña?».', 409);
      const u = await creaUsuario(correo, clave); await rpc('cuenta_guardar', { p_id: u, p_nombre: nombre, p_telefono: tel, p_correo: correo, p_alta: null });
      return out({ ok: true });
    }
    // Contraseña olvidada: se envía un código al correo. Siempre responde igual, exista o no la cuenta.
    if (d.accion === 'olvido') { const correo = mail(d.correo); if (!correo) throw new Aviso('Escriba su correo.'); await rpc('clave_olvido', { p_correo: correo }); return out({ ok: true }); }
    if (d.accion === 'nueva_clave') {
      const correo = mail(d.correo), clave = clave_(d.clave); if (!correo) throw new Aviso('Escriba su correo.');
      const u = await rpc('clave_verifica', { p_correo: correo, p_codigo: String(d.codigo ?? '') }); if (!u) throw new Aviso('El código no es correcto o ya venció. Pida uno nuevo.', 403);
      const e2 = await cambiaClave(sb, u as string, clave); if (e2) throw new Aviso(e2);
      return out({ ok: true });
    }
    // El propietario comienza solo. Si los contratos todavía no están habilitados, responde «cerrado» y la página envía una solicitud normal.
    if (d.accion === 'iniciar') {
      if (d.autoriza !== true) throw new Aviso('Marque la autorización para poder responderle.');
      const v = d.previo ?? {}, nn = (x: unknown, mx: number) => { const n = Number(x); return Number.isFinite(n) && n > 0 && n <= mx ? n : ''; };
      const previo = { tipo: TIPOS.includes(String(v.tipo)) ? String(v.tipo) : '', provincia: tx(v.provincia, 40), ciudad: tx(v.ciudad, 40), sector: nom(tx(v.sector, 50)), precio: nn(v.precio, 999999999), habitaciones: nn(v.habitaciones, 30), banos: nn(v.banos, 30), parqueos: nn(v.parqueos, 30), metros: nn(v.metros, 9999999), estado: ESTADOS.includes(String(v.estado)) ? String(v.estado) : '', descripcion: may(tx(v.descripcion, 1500)), amenidades: Array.isArray(v.amenidades) ? AMEN.filter((a) => v.amenidades.includes(a)) : [], lugar: tx(v.lugar, 90) };
      const og = ip ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sd:' + ip)))].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('') : '';
      const r = await rpc('iniciar_alta', { p_nombre: nom(tx(d.nombre, 80)), p_telefono: String(d.telefono ?? ''), p_correo: mail(d.correo), p_previo: previo, p_origen: og });
      return out(r ? { ok: true, ...r } : { ok: true, cerrado: true });
    }
    // Propuesta de un propietario desde la página, con sus fotos.
    if (d.accion === 'propuesta') {
      const tel = String(d.telefono ?? '').replace(/\D/g, '');
      const t0 = new Date(Date.now() - 5000).toISOString();
      await rpc('enviar_solicitud', { p_clase: 'Vender', p_nombre: String(d.nombre ?? ''), p_telefono: String(d.telefono ?? ''), p_detalle: d.detalle ?? {}, p_autoriza: d.autoriza === true });
      const { data: s } = await sb.from('solicitudes').select('id').eq('telefono', tel).eq('clase', 'Vender').gte('creado', t0).is('llave', null).order('creado', { ascending: false }).limit(1).maybeSingle();
      if (!s) return out({ ok: true });
      const llave = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' }[c]!));
      await sb.from('solicitudes').update({ llave }).eq('id', s.id);
      return out({ ok: true, llave });
    }
    // Tasas de los bancos: consulta la API de estadísticas de la Superintendencia de Bancos. Solo lo puede pedir la propia base de datos.
    if (d.accion === 'tasas') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const { data: k } = await sb.rpc('clave_sb'); if (!k) return out({ ok: false, falta: 'clave' });
      const pon = (n: string, v: string) => sb.from('llaves').upsert({ nombre: n, valor: v });
      const hoy = new Date(), mes = (m: number) => { const x = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - m, 1)); return x.toISOString().slice(0, 7); };
      const base = 'https://apis.sb.gob.do/estadisticas/v2/';
      // Primero se comprueba la clave con un servicio conocido; luego se buscan los de tasas.
      // Cartera hipotecaria por entidad: bancos múltiples, asociaciones y bancos de ahorro y crédito.
      type Fila = { periodo: string; tipoEntidad: string; entidad: string; tipoCartera: string; cantidadCredito: number; deuda: number; tasaPorDeuda: number; tasaPromedioPonderado: number };
      let s0 = 0, detalle = '';
      // Las nueve consultas van a la vez: por tipo de cartera, por moneda y por tipo de préstamo, para las tres clases de entidad.
      const trae = async (ruta: string, te: string, n: number) => { try { const x = await fetch(base + ruta + '?' + new URLSearchParams({ periodoInicial: mes(n), periodoFinal: mes(0), tipoEntidad: te, paginas: '1', registros: '20000' }), { headers: { 'Ocp-Apim-Subscription-Key': String(k), 'User-Agent': 'Mozilla/5.0 (Soy Dueño)' }, signal: AbortSignal.timeout(45000) }); if (ruta.endsWith('tipo') && te === 'BM') s0 = x.status; const j = x.ok ? await x.json() : null; if (Array.isArray(j)) return j; detalle += ruta + ':' + te + ':' + x.status + ' '; } catch (e) { detalle += ruta + ':' + te + ':' + String(e).slice(0, 60) + ' '; } return []; };
      const TE = ['BM', 'AAyP', 'BAyC'], R = await Promise.all([...TE.map((te) => trae('carteras/creditos/tipo', te, 5)), ...TE.map((te) => trae('carteras/creditos/moneda', te, 3)), ...TE.map((te) => trae('carteras/creditos/facilidad', te, 3))]);
      const filas: Fila[] = R.slice(0, 3).flat();
      if (s0 === 401 || s0 === 403) { await sb.from('llaves').delete().eq('nombre', 'sb_estado'); await pon('sb_error', String(s0)); return out({ ok: false, s0 }); }
      // Último mes de cada entidad; la tasa se comprueba también como intereses ÷ deuda.
      const hip = filas.filter((f) => /hipotecario/i.test(f.tipoCartera) && f.deuda > 0 && f.cantidadCredito >= 50);
      const ult: Record<string, Fila> = {}; for (const f of hip) if (!ult[f.entidad] || f.periodo > ult[f.entidad].periodo) ult[f.entidad] = f;
      const reg = Object.values(ult).filter((f) => { const t2 = f.tasaPorDeuda / f.deuda; return Math.abs(t2 - f.tasaPromedioPonderado) < 0.05 && t2 > 1 && t2 < 40; })
        .map((f) => ({ entidad: f.entidad, tipo_entidad: f.tipoEntidad, moneda: 'TODAS', tasa: Math.round(f.tasaPromedioPonderado * 100) / 100, periodo: f.periodo, cantidad: f.cantidadCredito, deuda: Math.round(f.deuda), fuente: 'Superintendencia de Bancos', actualizado: new Date().toISOString() }));
      if (!reg.length) { await pon('sb_error', 'sin datos ' + detalle); return out({ ok: false, detalle }); }
      // Por moneda: préstamos hipotecarios en dólares (USD) y en pesos (DOP) de cada entidad.
      type FM = Fila & { tipoMoneda: string }; type FF = Fila & { facilidad: string };
      const fm = R.slice(3, 6).flat() as FM[], ff = R.slice(6, 9).flat() as FF[];
      const ok = (f: Fila) => { const t2 = f.tasaPorDeuda / f.deuda; return f.deuda > 0 && Math.abs(t2 - f.tasaPromedioPonderado) < 0.05 && t2 > 1 && t2 < 40; };
      const um: Record<string, FM> = {};
      for (const f of fm) { if (!/hipotecario/i.test(f.tipoCartera) || f.cantidadCredito < 20 || !ok(f)) continue; const m = /extranjera/i.test(f.tipoMoneda) ? 'USD' : /nacional/i.test(f.tipoMoneda) ? 'DOP' : ''; if (!m) continue; const kk = f.entidad + '|' + m; if (!um[kk] || f.periodo > um[kk].periodo) um[kk] = f; }
      const regM = Object.entries(um).map(([kk, f]) => ({ entidad: f.entidad, tipo_entidad: f.tipoEntidad, moneda: kk.split('|')[1], tasa: Math.round(f.tasaPromedioPonderado * 100) / 100, periodo: f.periodo, cantidad: f.cantidadCredito, deuda: Math.round(f.deuda), fuente: 'Superintendencia de Bancos', actualizado: new Date().toISOString() }));
      const todo = [...reg, ...regM];
      const { error: e1 } = await sb.from('tasas_bancos').upsert(todo, { onConflict: 'entidad,moneda' }); if (e1) { await pon('sb_error', 'guardar ' + e1.message); return out({ ok: false }); }
      const { data: viejas } = await sb.from('tasas_bancos').select('entidad,moneda'); const ya = new Set(todo.map((r) => r.entidad + '|' + r.moneda));
      for (const v of viejas ?? []) if (!ya.has(v.entidad + '|' + v.moneda)) await sb.from('tasas_bancos').delete().eq('entidad', v.entidad).eq('moneda', v.moneda);
      // Por tipo de préstamo de vivienda: promedio ponderado por deuda de todas las entidades, en el último mes disponible.
      const fv = ff.filter((f) => /vivienda/i.test(f.facilidad) && ok(f)); const pmax = fv.reduce((s, f) => f.periodo > s ? f.periodo : s, '');
      const ag: Record<string, { d: number; i: number; c: number; e: Set<string> }> = {};
      for (const f of fv) { if (f.periodo !== pmax) continue; const g = ag[f.facilidad] ??= { d: 0, i: 0, c: 0, e: new Set() }; g.d += f.deuda; g.i += f.tasaPorDeuda; g.c += f.cantidadCredito; g.e.add(f.entidad); }
      const regT = Object.entries(ag).filter(([, g]) => g.c >= 50 && g.d > 0).map(([n, g]) => ({ facilidad: n, tasa: Math.round(g.i / g.d * 100) / 100, cantidad: g.c, deuda: Math.round(g.d), entidades: g.e.size, periodo: pmax, actualizado: new Date().toISOString() }));
      if (regT.length) { await sb.from('tasas_tipos').delete().neq('facilidad', ''); await sb.from('tasas_tipos').insert(regT); }
      await sb.from('llaves').delete().eq('nombre', 'sb_error'); await pon('sb_estado', 'Conectado'); await pon('sb_prueba', JSON.stringify({ filas: filas.length, entidades: reg.length, monedas: regM.length, tipos: regT.length, detalle }));
      return out({ ok: true, entidades: reg.length, monedas: regM.length, tipos: regT.map((x) => x.facilidad + ' ' + x.tasa + ' (' + x.cantidad + ')') });
    }
    // Tasas hipotecarias de cooperativas: el IDECOOP no publica tasas comparables; se lee la que cada cooperativa publica en su página.
    // Si una página cambia y no se puede leer, esa cooperativa deja de mostrarse y la base de datos avisa al dueño.
    if (d.accion === 'cooperativas') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const ACE: Record<string, string> = { aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', ntilde: 'ñ', Ntilde: 'Ñ', nbsp: ' ', amp: '&' };
      const texto = (h: string) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&([a-zA-Z]+);/g, (m, n) => ACE[n] ?? m).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ');
      const num = (x: string) => +x.replace(',', '.');
      const COOP = [
        { id: 'coopmedica', nombre: 'Coopmedica', url: 'https://coopmedica.com/Servicios/Calculadoras',
          lee: (t: string) => { const m = t.match(/Pr[eé]stamo\s+Hipotecario\s*(\d+(?:[.,]\d+)?)\s*%\s*-\s*(\d+(?:[.,]\d+)?)\s*%/i); return m ? { min: num(m[1]), max: num(m[2]), plazo: null } : null; } },
        { id: 'mamoncito', nombre: 'Mamoncito', url: 'https://mamoncito.com.do/personal/tasas',
          lee: (t: string) => { const m = t.match(/Pr[eé]stamo\s+Hipotecario\s*(\d+(?:[.,]\d+)?)\s*%\s*-\s*(\d+(?:[.,]\d+)?)\s*%/i); return m ? { min: num(m[1]), max: num(m[2]), plazo: null } : null; } },
      ];
      const res = await Promise.all(COOP.map(async (c) => {
        try {
          // Si la dirección principal no responde, se prueba con «www.» delante y, si tampoco, a través del servidor del sitio.
          const pide = (u: string) => fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Soy Dueño)', Accept: 'text/html' }, signal: AbortSignal.timeout(30000) });
          let r: Response; try { r = await pide(c.url); } catch { try { r = await pide(c.url.replace('://', '://www.')); } catch { r = await pide('https://soydueno.com/api/coop?id=' + c.id); } }
          if (!r.ok) throw new Error('HTTP ' + r.status);
          const v = c.lee(texto(await r.text()));
          if (!v || !(v.min > 3 && v.min < 40 && v.max >= v.min && v.max < 40)) throw new Error('No se encontró la tasa hipotecaria en la página.');
          return { id: c.id, nombre: c.nombre, url: c.url, tasa_min: v.min, tasa_max: v.max, plazo_meses: v.plazo, moneda: 'DOP', leido: new Date().toISOString(), ok: true, error: '' };
        } catch (e) { return { id: c.id, nombre: c.nombre, url: c.url, ok: false, error: String((e as Error).message || e).slice(0, 200) }; }
      }));
      // Se lee cada 6 horas. Si una lectura falla, se sigue mostrando la última buena hasta 3 días; pasado ese tiempo se oculta y se avisa.
      const { data: antes } = await sb.from('tasas_cooperativas').select('id,leido,ok');
      // Solo se tocan las cooperativas de la lectura automática; las aproximadas (cargadas con su fuente) no se cambian aquí.
      for (const x of res) {
        const v = (antes ?? []).find((y) => y.id === x.id), fresca = v?.ok && v.leido && Date.now() - Date.parse(v.leido) < 3 * 864e5;
        const fila = !x.ok && fresca ? { id: x.id, nombre: x.nombre, url: x.url, error: x.error } : x;
        const { error } = await sb.from('tasas_cooperativas').upsert(fila, { onConflict: 'id' }); if (error) return out({ ok: false, error: error.message });
      }
      return out({ ok: true, cooperativas: res.map((x) => x.nombre + ': ' + (x.ok ? (x as { tasa_min: number }).tasa_min + ' %' : 'sin leer (' + x.error + ')')) });
    }
    // Qué hay cerca de cada punto de sector: lugares más próximos (Photon, de OpenStreetMap) y minutos en carro (OSRM).
    // Nunca la dirección exacta: solo el punto del sector. Se renueva cada 30 días; si un servicio falla se reintenta en la próxima vuelta.
    if (d.accion === 'cercanias') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const { data: cs } = await sb.from('catalogo').select('lat,lng');
      const { data: hs } = await sb.from('cercanias').select('lat,lng,completo,intentos,leido,pedidos,pedido_en');
      const ya = new Map((hs ?? []).map((h) => [(+h.lat).toFixed(3) + ',' + (+h.lng).toFixed(3), h]));
      const ahora = Date.now();
      const pts = [...new Set((cs ?? []).filter((c) => c.lat != null && c.lng != null).map((c) => (+c.lat).toFixed(3) + ',' + (+c.lng).toFixed(3)))].filter((k) => {
        const h = ya.get(k); if (!h) return true; if (h.pedidos) return true; const t = h.leido ? Date.parse(h.leido) : 0;
        return h.completo ? ahora - t > 30 * 864e5 : h.intentos < 8 && ahora - t > 50 * 60e3;
      }).slice(0, 8);
      const H = { 'User-Agent': 'SoyDueno/1.0 (https://soydueno.com)' };
      const kmD = (a: number, b: number, c: number, e: number) => { const R = Math.PI / 180, x = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((e - b) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
      const capN = (t: string) => String(t || '').trim().replace(/\s+/g, ' ').replace(/ (De|Del|Y) /g, (_m, w) => ' ' + w.toLowerCase() + ' ').replace(/^./, (c) => c.toLocaleUpperCase('es'));
      const CAT: [string, string, [string, number][], (n: string) => boolean][] = [
        ['uni', 'Universidad', [['amenity:university', 10]], (n) => !/^edificio\b/i.test(n) && /universi|pontificia|instituto|utesa|pucmm|uasd|uapa|o&m|\bisa\b/i.test(n)],
        ['col', 'Escuela o colegio', [['amenity:school', 3]], () => true],
        ['sup', 'Supermercado', [['shop:supermarket', 5]], (n) => !/colmad|modelo|fun\b/i.test(n) && /super|sirena|jumbo|bravo|nacional|pola|\bol[eé]\b|market|hiper|pricesmart|carrefour|iberia|plaza lama|mercado/i.test(n)],
        ['hos', 'Hospital o clínica', [['amenity:hospital', 8], ['amenity:clinic', 5]], (n) => !/laborator|farmac|dental|odonto|[oó]ptic|veterin|prestadora|liaison|servicio regional|estomatol|coop|ministerio|seguro/i.test(n) && /hospital|cl[ií]nica|centro m[eé]dico|policl[ií]nica|homs|metropolitano|materno|cardio|corazones|unidad/i.test(n)],
        ['cc', 'Centro comercial', [['shop:mall', 8]], (n) => /mall|plaza|centro comercial|galer[ií]a|multicentro|bella terra|colinas/i.test(n)],
      ];
      // Aeropuertos internacionales del país.
      const AER: [string, number, number][] = [['Aeropuerto Internacional del Cibao', 19.406, -70.605], ['Aeropuerto Internacional Gregorio Luperón', 19.758, -70.570], ['Aeropuerto Internacional de Las Américas', 18.430, -69.669], ['Aeropuerto Internacional de Punta Cana', 18.567, -68.363], ['Aeropuerto Internacional de La Romana', 18.451, -68.912], ['Aeropuerto Internacional de Samaná El Catey', 19.267, -69.742], ['Aeropuerto Internacional La Isabela', 18.573, -69.986]];
      const hecho: string[] = []; let nuevos = 0;
      for (const k of pts) {
        const [la, ln] = k.split(',').map(Number); let fallo = false; const X: string[] = [];
        type O = { n: string; y: number; x: number; d: number };
        const G: { k: string; t: string; u: O[] }[] = [];
        // Las consultas de lugares salen por la base de datos (pg_net) y se leen en la vuelta siguiente:
        // esta función también la llama pg_net, así que esperar aquí trancaría la cola.
        const h0 = ya.get(k) as { pedidos?: { ck: string; url: string; id: number }[]; pedido_en?: string; intentos?: number } | undefined;
        if (!h0?.pedidos) {
          if (nuevos++ >= 1) continue; // Un punto nuevo por vuelta: el servicio de lugares rechaza ráfagas.
          const urls = CAT.flatMap(([ck, , Q]) => Q.map(([tag, r]) => ({ ck, url: `https://photon.komoot.io/reverse?lat=${la}&lon=${ln}&radius=${r}&limit=8&osm_tag=${tag}` })));
          const { data: ids, error: ep } = await sb.rpc('cerca_pedir', { p_urls: urls.map((p) => p.url) });
          if (ep || !ids) { hecho.push(k + ' (no se pudo pedir)'); continue; }
          await sb.from('cercanias').upsert({ lat: la, lng: ln, pedidos: urls.map((p, n) => ({ ...p, id: ids[n] })), pedido_en: new Date().toISOString() }, { onConflict: 'lat,lng' });
          hecho.push(k + ' (pedido)'); continue;
        }
        const pedidos = h0.pedidos, ids = pedidos.map((p) => p.id);
        const { data: rs } = await sb.rpc('cerca_leer', { p_ids: ids });
        const resp = new Map<number, { status: number; cuerpo: string }>((rs ?? []).map((r: { id: number; status: number; cuerpo: string }) => [+r.id, { status: r.status, cuerpo: r.cuerpo }]));
        if (resp.size < ids.length && Date.now() - Date.parse(h0.pedido_en ?? '') < 40 * 60e3) { hecho.push(k + ' (esperando)'); continue; }
        for (const [ck, t, , ok] of CAT) {
          const L: O[] = [];
          pedidos.forEach((p, n) => {
            if (p.ck !== ck) return; const r = resp.get(+ids[n]);
            if (!r || r.status !== 200) { fallo = true; X.push(ck + ':' + (r?.status ?? 'sin respuesta')); return; }
            try { for (const f of JSON.parse(r.cuerpo).features ?? []) { const nm = capN(f.properties?.name), [x2, y2] = f.geometry?.coordinates ?? []; if (nm && y2 != null && ok(nm)) L.push({ n: nm, y: y2, x: x2, d: kmD(la, ln, y2, x2) }); } } catch { fallo = true; X.push(ck + ':json'); }
          });
          const u: O[] = [], vi = new Set<string>();
          for (const o of L.sort((p, q) => p.d - q.d)) { if (vi.has(o.n)) continue; vi.add(o.n); u.push(o); if (u.length >= 3) break; }
          if (u.length) G.push({ k: ck, t, u });
        }
        const ae = AER.map(([n, y, x]) => ({ n, y, x, d: kmD(la, ln, y, x) })).sort((p, q) => p.d - q.d)[0]; G.push({ k: 'aer', t: 'Aeropuerto', u: [ae] });
        const P = G.flatMap((g) => g.u); let D: { t: (number | null)[]; m: (number | null)[] } | null = null;
        try {
          const r = await fetch(`https://router.project-osrm.org/table/v1/driving/${ln},${la};${P.map((o) => o.x.toFixed(5) + ',' + o.y.toFixed(5)).join(';')}?sources=0&annotations=duration,distance`, { headers: H, signal: AbortSignal.timeout(15000) });
          if (r.ok) { const j = await r.json(); if (j.code === 'Ok') D = { t: j.durations[0].slice(1), m: j.distances[0].slice(1) }; }
        } catch (e) { X.push('osrm:' + String((e as Error)?.name || e).slice(0, 40)); }
        if (!D) fallo = true;
        let i = 0;
        const L = G.map((g) => { const c = g.u.map((o) => { const s = D?.t[i] ?? null, m = D?.m[i] ?? null; i++; return { ...o, s, m }; }); const b = D ? c.filter((o) => o.s != null).sort((p, q) => p.s! - q.s!)[0] : c[0]; if (!b) return null; return { k: g.k, t: g.t, n: b.n, min: b.s != null ? Math.max(1, Math.round(b.s / 60)) : null, km: Math.round((b.m != null ? b.m / 1000 : b.d) * 10) / 10 }; }).filter(Boolean);
        const h = ya.get(k), viejo = h ? (await sb.from('cercanias').select('doc').eq('lat', la).eq('lng', ln).single()).data?.doc ?? [] : [];
        const doc = !fallo || L.length >= (viejo as unknown[]).length ? L : viejo;
        await sb.from('cercanias').upsert({ lat: la, lng: ln, doc, completo: !fallo, pedidos: null, pedido_en: null, nota: X.join(' ').slice(0, 400) || null, intentos: fallo ? (h?.intentos ?? 0) + 1 : 0, leido: new Date().toISOString() }, { onConflict: 'lat,lng' });
        hecho.push(k + (fallo ? ' (incompleto)' : ''));
      }
      return out({ ok: true, puntos: hecho });
    }
    // Centro de cada sector para el mapa (OpenStreetMap). Solo busca los sectores que aún no tienen punto; máximo 5 intentos por sector.
    if (d.accion === 'zonas') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const { data: ps } = await sb.from('propiedades').select('sector,ciudad,provincia').eq('publicada', true).is('lat', null);
      const { data: zs } = await sb.from('zonas').select('sector,ciudad,ok,intentos');
      const ya = new Map((zs ?? []).map((z) => [z.sector + '|' + z.ciudad, z]));
      const pend = [...new Map((ps ?? []).filter((p) => p.sector && p.ciudad).map((p) => [p.sector + '|' + p.ciudad, p])).values()].filter((p) => { const z = ya.get(p.sector + '|' + p.ciudad); return !z || (!z.ok && z.intentos < 5); }).slice(0, 10);
      const hecho: string[] = [];
      for (const p of pend) {
        let lat: number | null = null, lng: number | null = null;
        // Primero a través del servidor del sitio, que sí alcanza los servicios de mapas.
        for (const q of [`${p.sector}, ${p.ciudad}, República Dominicana`, `${p.sector}, ${p.provincia || p.ciudad}, República Dominicana`]) {
          try { const r = await fetch('https://soydueno.com/api/geo?' + new URLSearchParams({ q }), { signal: AbortSignal.timeout(30000) }); if (r.ok) { const j = await r.json(); if (j.lat != null) { lat = j.lat; lng = j.lng; break; } } } catch { /* se intenta directo abajo */ }
        }
        if (lat == null) for (const q of [`${p.sector}, ${p.ciudad}, República Dominicana`, `${p.sector}, ${p.provincia || p.ciudad}, República Dominicana`]) {
          try {
            const r = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format: 'json', limit: '1', countrycodes: 'do' }), { headers: { 'User-Agent': 'SoyDueno/1.0 (soydueno.com)', 'Accept-Language': 'es' }, signal: AbortSignal.timeout(15000) });
            const j = r.ok ? await r.json() : [];
            if (j[0]) { lat = Math.round(+j[0].lat * 1000) / 1000; lng = Math.round(+j[0].lon * 1000) / 1000; break; }
          } catch { /* se reintenta en la próxima vuelta */ }
          await new Promise((x) => setTimeout(x, 1100));
        }
        // Segunda fuente (Photon, también de OpenStreetMap) si la primera no encontró el sector.
        if (lat == null) try {
          const r = await fetch('https://photon.komoot.io/api/?' + new URLSearchParams({ q: `${p.sector}, ${p.ciudad}, República Dominicana`, limit: '5' }), { headers: { 'User-Agent': 'SoyDueno/1.0 (soydueno.com)' }, signal: AbortSignal.timeout(15000) });
          const j = r.ok ? await r.json() : { features: [] };
          const f = (j.features ?? []).find((x: { properties: { countrycode?: string } }) => x.properties?.countrycode === 'DO');
          if (f) { lng = Math.round(f.geometry.coordinates[0] * 1000) / 1000; lat = Math.round(f.geometry.coordinates[1] * 1000) / 1000; }
        } catch { /* se reintenta en la próxima vuelta */ }
        const z = ya.get(p.sector + '|' + p.ciudad);
        await sb.from('zonas').upsert({ sector: p.sector, ciudad: p.ciudad, lat, lng, ok: lat != null && lat > 17 && lat < 20.2 && lng! > -72.1 && lng! < -68.2, intentos: (z?.intentos ?? 0) + 1, actualizado: new Date().toISOString() }, { onConflict: 'sector,ciudad' });
        hecho.push(p.sector + ', ' + p.ciudad + ': ' + (lat != null ? lat + ',' + lng : 'sin resultado'));
        await new Promise((x) => setTimeout(x, 1100));
      }
      return out({ ok: true, zonas: hecho });
    }
    // Prepara el servicio de códigos. Solo lo puede pedir la propia base de datos.
    if (d.accion === 'preparar') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      await carga(); if (!TX) return out({ ok: false, falta: 'TELNYX_API_KEY' });
      const falla = async (paso: string, estado: number, errores: unknown) => { await sb.from('llaves').upsert({ nombre: 'telnyx_error', valor: `${paso}: ${estado}` }); return out({ ok: false, paso, estado, errores }); };
      if (await perfil()) return out({ ok: true, ya: true });
      const t = await telnyx('/verify_profiles/templates', { text: 'Soy Dueno: {{code}} es su codigo para firmar el acuerdo de su propiedad. No lo comparta.' });
      if (!t.ok) return await falla('plantilla', t.estado, t.d.errors);
      // Sin remitente propio: Telnyx elige el que entrega en cada país. La llamada queda como segunda vía.
      const base = { name: 'Soy Dueno contratos', sms: { app_name: 'Soy Dueno', code_length: 6, messaging_template_id: t.d.data.id, whitelisted_destinations: ['DO', 'US', 'PR', 'CA', 'ES'], default_verification_timeout_secs: 600 } };
      const voz = { call: { app_name: 'Soy Dueno', code_length: 6, whitelisted_destinations: ['DO', 'US', 'PR', 'CA', 'ES'], default_verification_timeout_secs: 600 } };
      let p = await telnyx('/verify_profiles', { ...base, ...voz, language: 'es-MX' }); if (!p.ok) p = await telnyx('/verify_profiles', { ...base, ...voz, language: 'es-ES' }); if (!p.ok) p = await telnyx('/verify_profiles', { ...base, ...voz }); if (!p.ok) p = await telnyx('/verify_profiles', base);
      if (!p.ok) return await falla('perfil', p.estado, p.d.errors);
      const { error } = await sb.from('llaves').upsert({ nombre: 'telnyx_perfil', valor: p.d.data.id }); if (error) throw error;
      return out({ ok: true });
    }
    // Consultas de solo lectura a Telnyx para diagnosticar. Solo las puede pedir la propia base de datos.
    if (d.accion === 'consulta') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const ruta = String(d.ruta ?? ''); if (!/^\/(verifications|verify_profiles|balance|detail_records|messages|messaging_profiles|phone_numbers)\b[^\s]*$/.test(ruta)) throw new Aviso('Ruta no válida.');
      await carga(); const r = await fetch('https://api.telnyx.com/v2' + ruta, { headers: { Authorization: 'Bearer ' + TX, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
      return out({ estado: r.status, d: await r.json().catch(() => null) });
    }
    // Pone en español el mensaje de la llamada. Solo lo puede pedir la propia base de datos.
    if (d.accion === 'voz') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const pf = await perfil(); if (!pf) return out({ ok: false, falta: 'perfil' });
      const t = await telnyx('/verify_profiles/templates', { text: 'Soy Dueño. Su código para firmar el acuerdo de su propiedad es {{code}}. Repetimos: {{code}}.' }), s = await telnyx('/verify_profiles/templates', { text: 'Soy Dueno: {{code}} es su codigo para firmar el acuerdo de su propiedad. No lo comparta.' });
      if (!t.ok || !s.ok) return out({ ok: false, paso: 'plantilla', errores: [t.d.errors, s.d.errors] });
      const r = await fetch('https://api.telnyx.com/v2/verify_profiles/' + pf, { method: 'PATCH', headers: { Authorization: 'Bearer ' + TX, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ language: 'es-MX', sms: { messaging_template_id: s.d.data.id, app_name: 'Soy Dueno', code_length: 6, whitelisted_destinations: ['DO', 'US', 'PR', 'CA', 'ES'], default_verification_timeout_secs: 600 }, call: { messaging_template_id: t.d.data.id, app_name: 'Soy Dueno', code_length: 6, whitelisted_destinations: ['DO', 'US', 'PR', 'CA', 'ES'], default_verification_timeout_secs: 600 } }), signal: AbortSignal.timeout(12000) });
      return out({ ok: r.ok, estado: r.status, d: await r.json().catch(() => null) });
    }
    // Envía un código de prueba. Solo lo puede pedir la propia base de datos.
    if (d.accion === 'probar') {
      const { data: a } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
      if (!a?.valor || req.headers.get('x-aviso') !== a.valor) throw new Aviso('Sin permiso.', 403);
      const pf = await perfil(); if (!pf) return out({ ok: false, falta: 'perfil' });
      const r = await telnyx('/verifications/' + (d.via === 'call' ? 'call' : 'sms'), { phone_number: String(d.telefono), verify_profile_id: pf, timeout_secs: 600 });
      return out({ ok: r.ok, estado: r.estado, errores: r.d.errors, dato: r.d.data && { id: r.d.data.id, status: r.d.data.status } });
    }
    // Invitación de desarrollador: revisa el código y crea (o une) su cuenta con correo y contraseña.
    if (d.accion === 'dev_ver' || d.accion === 'dev_cuenta') {
      const ll = String(d.llave ?? ''); if (!LL.test(ll)) throw new Aviso('El enlace no es válido.', 404);
      const cod = String(d.codigo ?? '').replace(/\D/g, '').slice(0, 6);
      const v = await rpc('desarrollador_aceptar', { p_llave: ll, p_codigo: cod, p_usuario: null });
      if (v === 'vencido') throw new Aviso('La invitación venció. Pida una nueva a Soy Dueño.', 410);
      if (v === 'bloqueado') throw new Aviso('Demasiados intentos. Pida una invitación nueva a Soy Dueño.', 403);
      if (v === 'mal') throw new Aviso('El código no es correcto.', 403);
      if (d.accion === 'dev_ver') return out({ ok: true });
      const correo = mail(d.correo), clave = clave_(d.clave); if (!correo) throw new Aviso('Escriba su correo.');
      let u = await usuarioDe(correo);
      if (u) { if ((await pruebaClave(correo, clave)) !== u) throw new Aviso('Ese correo ya tiene una cuenta. Escriba la contraseña de esa cuenta.', 409); }
      else u = await creaUsuario(correo, clave);
      const w = await rpc('desarrollador_aceptar', { p_llave: ll, p_codigo: cod, p_usuario: u }); if (w !== 'ok') throw new Aviso('No se pudo completar. Pida una invitación nueva a Soy Dueño.');
      return out({ ok: true });
    }
    const llave = String(d.llave ?? ''); if (!LL.test(llave)) throw new Aviso('El enlace no es válido.', 404);
    if (d.accion === 'propuesta_foto') {
      const { data: s } = await sb.from('solicitudes').select('id,fotos,creado').eq('llave', llave).maybeSingle();
      if (!s || Date.now() - +new Date(s.creado) > 864e5) throw new Aviso('El enlace ya no admite fotos.', 410);
      if (s.fotos.length >= 12) throw new Aviso('Puede enviar hasta 12 fotos.');
      const n = `solicitud/${s.id}/${crypto.randomUUID()}.jpg`;
      const { error } = await sb.storage.from('expedientes').upload(n, jpg(d.foto), { contentType: 'image/jpeg' }); if (error) throw new Aviso('No se pudo subir la foto.', 500);
      await sb.from('solicitudes').update({ fotos: [...s.fotos, n] }).eq('id', s.id);
      return out({ ok: true, fotos: s.fotos.length + 1 });
    }

    let { data: c } = await sb.from('contratos').select('*').eq('llave', llave).maybeSingle();
    const { data: al } = await sb.from('altas').select('*').eq('llave', llave).maybeSingle();
    if (!c && !al) throw new Aviso('El enlace no es válido.', 404);
    // Los enlaces nuevos piden el código que Soy Dueño entrega aparte. La base cuenta los intentos.
    if (d.accion === 'codigo_correo') { await rpc('alta_codigo_correo', { p_llave: llave }); return out({ ok: true }); }
    if (al?.codigo) {
      const v = await rpc('alta_codigo', { p_llave: llave, p_codigo: String(d.codigo ?? '').replace(/\D/g, '').slice(0, 6) });
      if (v === 'bloqueado') throw new Aviso('Demasiados intentos. Pida un código nuevo a Soy Dueño.', 403);
      if (v === 'mal') throw new Aviso('El código no es correcto.', 403);
      if (v !== 'ok') { const { data: w } = await sb.from('ajustes').select('whatsapp').eq('id', 1).single(); if (d.accion !== 'ver') throw new Aviso('Escriba su código de acceso.', 403); return out({ estado: 'Código', nombre: al.nombre.split(' ')[0], correo: tapa(al.correo), empresa: { whatsapp: w?.whatsapp ?? '' } }); }
    }
    // «Prefiero que me llamen»: avisa al equipo con su nombre, teléfono y el paso en que va.
    if (d.accion === 'llamar') { if (!al) throw new Aviso('Escríbanos por WhatsApp.'); const t = String(await rpc('alta_llamar', { p_llave: llave }) ?? ''); return out({ ok: true, tel: t.slice(-4) }); }
    // Invitación: con el enlace y el código, el propietario crea su acceso con correo y contraseña (o une esta propiedad a su cuenta).
    if (d.accion === 'cuenta') {
      if (!al) throw new Aviso('Este enlace no admite cuenta.');
      if (al.usuario) return out({ ok: true });
      const correo = mail(d.correo), clave = clave_(d.clave); if (!correo) throw new Aviso('Escriba su correo.');
      let u = await usuarioDe(correo);
      if (u) { if ((await pruebaClave(correo, clave)) !== u) throw new Aviso('Ese correo ya tiene una cuenta. Escriba la contraseña de esa cuenta.', 409); }
      else u = await creaUsuario(correo, clave);
      await rpc('cuenta_guardar', { p_id: u, p_nombre: al.nombre, p_telefono: al.telefono, p_correo: correo, p_alta: al.id });
      return out({ ok: true });
    }
    if (al && !c && new Date(al.vence) < new Date()) throw new Aviso('El enlace venció. Pida uno nuevo a Soy Dueño.', 410);
    const firmado = async () => !!c && (!['Enviado', 'Por firmar'].includes(c.estado) || !!(await sb.from('contrato_firmas').select('id').eq('contrato_id', c.id).limit(1).maybeSingle()).data);
    // Lo que el propietario ya puso de su propiedad, para completarlo o corregirlo.
    const ficha = async () => {
      const { data: q } = al?.propiedad_id ? await sb.from('propiedades').select('titulo,tipo,provincia,ciudad,sector,precio,precio_rd,habitaciones,banos,parqueos,metros,estado,entrega,descripcion,amenidades,fotos,videos').eq('id', al.propiedad_id).maybeSingle() : { data: null };
      const { data: n } = q && !c && !+q.precio && !+q.precio_rd ? await sb.from('propiedades_internas').select('doc').eq('propiedad_id', al.propiedad_id).maybeSingle() : { data: null };
      // Moneda: la del contrato si ya existe; si no, la de la propiedad (las publicadas en pesos se firman en pesos).
      const moneda = c ? (c.moneda ?? 'USD') : q && !+q.precio && +q.precio_rd ? 'DOP' : 'USD';
      return { ...(q ?? al?.previo ?? {}), moneda, precio: !q && al?.previo?.precio ? +al.previo.precio : c ? +c.precio : q && +q.precio ? +q.precio : q && +q.precio_rd ? +q.precio_rd : +(n?.doc?.price ?? 0) || '', fotos: q?.fotos ?? al?.fotos ?? [], videos: q?.videos ?? [] };
    };
    if (d.accion === 'alta_foto' || d.accion === 'alta_video' || d.accion === 'alta') {
      if (!al) throw new Aviso('Este enlace no admite cambios.');
      if (await firmado()) throw new Aviso('El contrato ya tiene una firma y no se puede cambiar.');
      if (d.accion === 'alta_foto') {
        if (al.fotos.length >= 40) throw new Aviso('Puede enviar hasta 20 fotos.');
        const u = crypto.randomUUID(), n = u + '.jpg', op = { contentType: 'image/jpeg', cacheControl: '31536000' }, { error } = await sb.storage.from('fotos').upload(n, jpg(d.foto), op); if (error) throw new Aviso('No se pudo subir la foto.', 500);
        if (d.mini) await sb.storage.from('fotos').upload(u + '-m.jpg', jpg(d.mini, 900_000), op).catch(() => null);
        const foto = sb.storage.from('fotos').getPublicUrl(n).data.publicUrl, { data: f2 } = await sb.from('altas').select('fotos').eq('id', al.id).single();
        await sb.from('altas').update({ fotos: [...(f2?.fotos ?? []), foto] }).eq('id', al.id);
        return out({ ok: true, foto });
      }
      if (d.accion === 'alta_video') {
        const ex = String(d.ext), u = crypto.randomUUID(), n = `${u}.${ex}`; if (!['mp4', 'mov', 'webm'].includes(ex)) throw new Aviso('Ese formato de video no se acepta.');
        if (al.videos.length >= 8) throw new Aviso('Llegó al límite de videos. Escríbanos por WhatsApp.');
        const { error: e1 } = await sb.storage.from('fotos').upload(u + '-p.jpg', jpg(d.portada, 1_500_000), { contentType: 'image/jpeg', cacheControl: '31536000' }); if (e1) throw new Aviso('No se pudo subir el video.', 500);
        const { data: s, error: e2 } = await sb.storage.from('fotos').createSignedUploadUrl(n); if (e2 || !s) throw new Aviso('No se pudo subir el video.', 500);
        const video = sb.storage.from('fotos').getPublicUrl(n).data.publicUrl, { data: f2 } = await sb.from('altas').select('videos').eq('id', al.id).single();
        await sb.from('altas').update({ videos: [...(f2?.videos ?? []), video] }).eq('id', al.id);
        return out({ ok: true, video, nombre: n, firma: s.token });
      }
      const x = d.propiedad ?? {}, num = (v: unknown, m: string, mx: number) => { const n = v === '' || v == null ? 0 : Number(v); if (!Number.isFinite(n) || n < 0 || n > mx) throw new Aviso(m); return n; };
      const tipo = String(x.tipo); if (!TIPOS.includes(tipo)) throw new Aviso('Elija el tipo de propiedad.');
      const sector = nom(tx(x.sector, 50)), provincia = tx(x.provincia, 40), ciudad = tx(x.ciudad, 40); if (provincia.length < 3) throw new Aviso('Elija la provincia.'); if (ciudad.length < 3) throw new Aviso('Elija la ciudad.');
      const precio = num(x.precio, 'Escriba el precio.', 999999999); if (!precio) throw new Aviso('Escriba el precio.');
      const fotos = Array.isArray(x.fotos) ? x.fotos.map(String).slice(0, 20) : []; if (!fotos.length) throw new Aviso('Agregue al menos una foto.');
      const estado = tipo === 'Solar' ? '' : String(x.estado); if (estado && !ESTADOS.includes(estado)) throw new Aviso('Elija el estado de la propiedad.');
      const entrega = estado && estado !== 'Lista' ? String(x.entrega ?? '') : ''; if (estado && estado !== 'Lista' && !/^20\d\d-(0[1-9]|1[0-2])$/.test(entrega)) throw new Aviso('Indique el mes de entrega.');
      const vive = ['Apartamento', 'Casa', 'Villa'].includes(tipo);
      const p = { titulo: tx(x.titulo, 100).length >= 3 ? may(tx(x.titulo, 100)) : `${tipo} en ${sector || ciudad}`, tipo, provincia, ciudad, sector, precio, habitaciones: vive ? Math.round(num(x.habitaciones, 'Revise las habitaciones.', 30)) : 0, banos: tipo === 'Solar' ? 0 : num(x.banos, 'Revise los baños.', 30), parqueos: tipo === 'Solar' ? 0 : Math.round(num(x.parqueos, 'Revise los parqueos.', 30)), metros: num(x.metros, 'Revise los metros.', 9999999), estado, entrega, descripcion: may(tx(x.descripcion, 1500)), amenidades: Array.isArray(x.amenidades) ? AMEN.filter((a) => x.amenidades.includes(a)) : [], fotos, videos: Array.isArray(x.videos) ? x.videos.map(String).slice(0, 3) : [] };
      if (vive && !p.habitaciones) throw new Aviso('Escriba las habitaciones.'); if (vive && !p.banos) throw new Aviso('Escriba los baños.'); if (!p.metros) throw new Aviso('Escriba los metros cuadrados.');
      const id = await rpc('alta_completar', { p_id: al.id, p: { ...p, moneda: (await ficha()).moneda }, p_ip: ip, p_equipo: eq });
      c = (await sb.from('contratos').select('*').eq('id', id).single()).data; al.propiedad_id = c.propiedad_id; al.contrato_id = id; d.accion = 'ver';
    }
    if (!c) {
      if (d.accion !== 'ver') throw new Aviso('Complete primero los datos de su propiedad.');
      if (!al.abierto) { await sb.from('altas').update({ abierto: new Date().toISOString() }).eq('id', al.id); }
      const { data: e } = await sb.from('ajustes_internos').select('doc').eq('id', 1).single(), { data: w } = await sb.from('ajustes').select('whatsapp').eq('id', 1).single();
      return out({ estado: 'Alta', prueba: !!al.prueba, cuenta: !!al.usuario, correoCuenta: al.correo ?? '', propietario: al.nombre, razon: al.razon ?? '', tipo: al.tipo, dias: al.dias, comision: +al.comision, empresa: { legal: e?.doc?.legal ?? 'Soy Dueño', whatsapp: w?.whatsapp ?? '' }, ficha: await ficha() });
    }
    if (c.estado === 'Anulado') throw new Aviso('Este contrato fue anulado. Pida uno nuevo a Soy Dueño.', 410);
    const abierto = ['Enviado', 'Por firmar'].includes(c.estado);
    if (abierto && new Date(c.vence) < new Date()) throw new Aviso('El enlace venció. Pida uno nuevo a Soy Dueño.', 410);
    const vista = async (k = c) => {
      const { data: f } = await sb.from('contrato_firmas').select('orden,nombre,papel,documento,trazo,huella,creado,ip,telefono').eq('contrato_id', k.id).order('orden');
      const { data: p } = k.propiedad_id ? await sb.from('propiedades').select('fotos').eq('id', k.propiedad_id).maybeSingle() : { data: null };
      return { ...(al ? { cuenta: !!al.usuario, correoCuenta: al.correo ?? '' } : {}), numero: numero(k), id: k.propiedad_id, tipo: k.tipo, estado: k.estado, dias: k.dias, comision: +k.comision, precio: +k.precio, moneda: k.moneda ?? 'USD', prueba: !!k.prueba, propietario: k.propietario, razon: k.razon ?? '', propiedad: k.propiedad, foto: p?.fotos?.[0] ?? '', empresa: { legal: k.empresa.legal, rep: k.empresa.rep, whatsapp: k.empresa.whatsapp },
        texto: k.texto, huella: k.huella, datos: abierto ? k.datos : undefined, correo: abierto ? al?.correo || undefined : undefined, conSms: abierto && !!(await exige()), sms: !!k.datos?.sms, firmantes: k.firmantes.map((x: { nombre: string; papel: string; telefono?: string }) => ({ nombre: x.nombre, papel: x.papel, tel: String(x.telefono ?? '').slice(-4) })), ficha: al && abierto && !(f ?? []).length ? await ficha() : undefined, firmas: (f ?? []).map((x) => ({ ...x, telefono: x.telefono.slice(-4) })), creado: k.creado, firmado: k.firmado, inicio: k.inicio, fin: k.fin,
        informe: ['Firmado', 'Terminado'].includes(k.estado) ? await rpc('informe_propietario', { p_contrato: k.id }) : null };
    };
    const fresco = async () => vista((await sb.from('contratos').select('*').eq('id', c.id).single()).data);
    if (d.accion === 'ver') { if (!c.abierto) await rpc('contrato_abrir', { p_id: c.id, p_ip: ip, p_equipo: eq }); return out(await vista()); }
    if (d.accion === 'vendi') {
      if (!['Firmado', 'Terminado'].includes(c.estado)) throw new Aviso('Este contrato no está vigente.');
      const pr = Number(d.precio ?? 0); await rpc('propietario_vendio', { p_contrato: c.id, p_nombre: nom(tx(d.nombre, 80)), p_telefono: tx(d.telefono, 30), p_precio: Number.isFinite(pr) && pr > 0 && pr < 1e9 ? pr : 0 });
      return out({ ok: true });
    }
    if (d.accion === 'informe') return out({ estado: c.estado, informe: await rpc('informe_propietario', { p_contrato: c.id }) });
    if (d.accion === 'datos') {
      if (!abierto) throw new Aviso('Este contrato ya no se puede completar.');
      const x = d.datos ?? {}, uno = (v: unknown, l: string[], m: string) => { if (!l.includes(String(v))) throw new Aviso(m); return String(v); }, req_ = (v: unknown, m: string, n = 3, k = 160) => { const t = tx(v, k); if (t.length < n) throw new Aviso(m); return may(t); };
      const rz = String(c.razon ?? '').trim(), rnc = String(x.rnc ?? '').replace(/\D/g, '');
      if (rz && !/^\d{9}$/.test(rnc) && !/^\d{11}$/.test(rnc)) throw new Aviso('Revise el RNC de la empresa: son 9 dígitos.');
      const t: Record<string, unknown> & { civil: string; calidad: string; copropietario?: Record<string, string> } = { nombre: nom(req_(x.nombre, rz ? 'Escriba el nombre completo del representante.' : 'Escriba su nombre completo.', 5, 80)), tipoDoc: uno(x.tipoDoc, ['Cédula', 'Pasaporte'], 'Elija el tipo de documento.'), documento: '', civil: rz ? '' : uno(x.civil, CIVIL, 'Elija su estado civil.'), calidad: rz ? CAL[3] : uno(x.calidad, CAL, 'Elija en qué calidad firma.'), ...(rz ? { razon: rz, rnc: rnc.length === 9 ? rnc.replace(/(\d)(\d{2})(\d{5})(\d)/, '$1-$2-$3-$4') : rnc.replace(/(\d{3})(\d{7})(\d)/, '$1-$2-$3') } : {}), domicilio: req_(x.domicilio, rz ? 'Escriba la dirección de la empresa.' : 'Escriba su domicilio.', 5), direccion: req_(x.direccion, 'Escriba la dirección del inmueble.', 5), matricula: tx(x.matricula, 40), cargas: tx(x.cargas, 300), correo: mail(x.correo), sms: !!(await exige()) };
      t.documento = doc(t.tipoDoc as string, String(x.documento ?? ''));
      const F: Record<string, unknown>[] = [{ nombre: t.nombre, documento: t.documento, papel: t.calidad, telefono: c.telefono }];
      const par = t.civil === CIVIL[1], cop = t.calidad === CAL[1];
      if (!rz && ((par && t.calidad !== CAL[2] && t.calidad !== CAL[3]) || cop)) {
        const y = x.copropietario ?? {}, q = par ? 'su cónyuge' : 'el copropietario';
        t.copropietario = { nombre: nom(req_(y.nombre, `Escriba el nombre completo de ${q}.`, 5, 80)), tipoDoc: uno(y.tipoDoc, ['Cédula', 'Pasaporte'], 'Elija el tipo de documento.'), documento: '', calidad: par ? 'Cónyuge' : 'Copropietario(a)' };
        t.copropietario.documento = doc(t.copropietario.tipoDoc, String(y.documento ?? ''));
        if (t.copropietario.documento === t.documento) throw new Aviso('Los dos documentos no pueden ser iguales.');
        let m = String(y.telefono ?? '').replace(/\D/g, ''); if (m.length === 10) m = '1' + m;
        if (t.sms && (m.length < 11 || m.length > 15)) throw new Aviso(`Escriba el teléfono de ${q}, con código de área.`);
        t.copropietario.telefono = m;
        F.push({ nombre: t.copropietario.nombre, documento: t.copropietario.documento, papel: t.copropietario.calidad, telefono: m });
      }
      const texto = contrato(c, t), huella = await sha(texto);
      await rpc('contrato_datos', { p_id: c.id, p_datos: t, p_firmantes: F, p_texto: texto, p_huella: huella, p_ip: ip, p_equipo: eq });
      return out(await fresco());
    }
    if (d.accion === 'codigo' || d.accion === 'confirmar') {
      const pf = await perfil(), orden = Number(d.orden), huella = String(d.huella ?? ''); if (!pf) throw new Aviso('El envío de códigos no está disponible. Escríbanos por WhatsApp.', 503);
      if (!Number.isInteger(orden)) throw new Aviso('Datos no válidos.');
      const falla = () => new Aviso('No se pudo completar con el servicio de mensajes. Intente en un minuto.', 502);
      if (d.accion === 'codigo') {
        const k = await rpc('codigo_pedir', { p_id: c.id, p_orden: orden, p_huella: huella });
        const via = d.via === 'call' ? 'call' : 'sms', r = await telnyx('/verifications/' + via, { phone_number: '+' + k.telefono, verify_profile_id: pf, timeout_secs: 600 }).catch(() => null);
        if (!r?.ok) throw r && r.estado >= 400 && r.estado < 500 && r.estado !== 401 && r.estado !== 429 ? new Aviso('No se pudo enviar el código a ese teléfono. Escríbanos por WhatsApp.') : falla();
        return out({ ok: true, tel: k.telefono.slice(-4) });
      }
      const cod = String(d.codigo ?? '').replace(/\D/g, ''); if (cod.length !== 6) throw new Aviso('Escriba los 6 dígitos del código.');
      const k = await rpc('codigo_intento', { p_id: c.id, p_orden: orden, p_huella: huella });
      const r = await telnyx(`/verifications/by_phone_number/${encodeURIComponent('+' + k.telefono)}/actions/verify`, { code: cod, verify_profile_id: pf }).catch(() => null);
      const e = r?.d?.data?.response_code;
      if (e !== 'accepted') throw e === 'rejected' ? new Aviso('El código no es correcto.') : e === 'expired' ? new Aviso('El código venció. Pida uno nuevo.') : e === 'max_attempts_exceeded' ? new Aviso('Demasiados intentos. Pida un código nuevo.') : r?.estado === 404 ? new Aviso('El código venció. Pida uno nuevo.') : falla();
      await rpc('codigo_listo', { p_codigo: k.id, p_ip: ip, p_equipo: eq });
      return out({ ok: true });
    }
    if (d.accion === 'firmar') {
      if (d.acepta !== true) throw new Aviso('Marque que leyó y acepta el contrato.');
      const tr = String(d.trazo ?? ''); if (!/^data:image\/png;base64,[A-Za-z0-9+/=]{300,200000}$/.test(tr)) throw new Aviso('Trace su firma en el recuadro.');
      const n = `contrato/${c.id}/${crypto.randomUUID()}.jpg`, { error } = await sb.storage.from('expedientes').upload(n, jpg(d.foto), { contentType: 'image/jpeg' }); if (error) throw new Aviso('No se pudo subir la foto del documento.', 500);
      try { await rpc('contrato_firmar', { p_id: c.id, p_orden: Number(d.orden), p_huella: String(d.huella ?? ''), p_trazo: tr, p_foto: n, p_ip: ip, p_equipo: eq }); } catch (e) { await sb.storage.from('expedientes').remove([n]); throw e; }
      return out(await fresco());
    }
    throw new Aviso('Acción no válida.');
  } catch (e) { return e instanceof Aviso ? out({ error: e.message }, e.s) : (console.error(e), out({ error: 'No se pudo completar. Intente de nuevo.' }, 500)); }
});
