// Envía los correos de la cola. La base llama con su secreto; el panel pide una prueba; el propietario puede darse de baja del informe.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { arma, MUESTRA, PLANTILLAS } from './plantillas.js';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
const ORI = ['https://soydueno.com', 'https://www.soydueno.com'], KEY = Deno.env.get('RESEND_API_KEY') ?? '', DE = 'Soy Dueño <avisos@soydueno.com>', YO = Deno.env.get('SUPABASE_URL') + '/functions/v1/correos';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const wa = async () => (await sb.from('ajustes').select('whatsapp').eq('id', 1).single()).data?.whatsapp ?? '';
async function manda(id: string, plantilla: string, para: string, datos: Record<string, unknown>, prueba = false) {
  const m = arma(plantilla, { ...datos, ...(PLANTILLAS[plantilla].baja ? { baja: 'https://soydueno.com/baja/#' + id } : {}) });
  const headers = PLANTILLAS[plantilla].baja && !prueba ? { 'List-Unsubscribe': `<${YO}?baja=${id}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Idempotency-Key': id }, body: JSON.stringify({ from: DE, to: [para], subject: (prueba ? 'Prueba: ' : '') + m.asunto, html: m.html, text: m.texto, headers, tags: [{ name: 'plantilla', value: plantilla }] }), signal: AbortSignal.timeout(12000) });
  const d = await r.json().catch(() => ({}));
  return r.ok ? { externo: d.id as string } : { error: `${r.status} ${d.name ?? ''} ${d.message ?? ''}`.trim() };
}
Deno.serve(async (req) => {
  const o = req.headers.get('Origin') ?? '', h: Record<string, string> = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (ORI.includes(o)) { h['Access-Control-Allow-Origin'] = o; h['Access-Control-Allow-Headers'] = 'content-type, apikey, authorization, x-client-info'; h['Access-Control-Allow-Methods'] = 'POST'; }
  const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return out({ error: 'Método no permitido.' }, 405);
  const directa = new URL(req.url).searchParams.get('baja'), d = directa ? { accion: 'baja', id: directa } : await req.json().catch(() => null);
  if (!d) return out({ error: 'Datos no válidos.' }, 400);
  if (d.accion === 'baja') { if (!UUID.test(String(d.id))) return out({ error: 'El enlace no es válido.' }, 404); const { data } = await sb.rpc('correo_baja', { p_id: d.id }); return data ? out({ ok: true }) : out({ error: 'El enlace no es válido.' }, 404); }
  const s = req.headers.get('x-aviso');
  if (s) {
    const { data: k } = await sb.from('llaves').select('valor').eq('nombre', 'aviso').single();
    if (!k?.valor || s !== k.valor) return out({ error: 'Sin permiso.' }, 403);
    if (!KEY) return out({ falta: 'RESEND_API_KEY' });
    const w = await wa(); let n = 0, mal = 0;
    for (let v = 0; v < 10; v++) {
      const { data: L } = await sb.rpc('correos_tomar', { p_n: 20 }); if (!L?.length) break;
      for (const c of L) {
        const r = await manda(c.id, c.plantilla, c.para, { ...c.datos, whatsapp: w }).catch((e) => ({ error: String(e?.message ?? e) })) as { externo?: string; error?: string };
        await sb.rpc('correo_resultado', { p_id: c.id, p_externo: r.externo ?? null, p_error: r.error ?? null });
        if (r.error) { mal++; console.error('correo', c.plantilla, r.error.slice(0, 160)); } else n++;
        await new Promise((x) => setTimeout(x, 130));
      }
    }
    return out({ enviados: n, fallidos: mal });
  }
  const { data: u } = await sb.auth.getUser((req.headers.get('Authorization') ?? '').replace(/^Bearer /, ''));
  if (!u?.user) return out({ error: 'Sin permiso.' }, 401);
  const { data: yo } = await sb.from('equipo').select('id').eq('id', u.user.id).eq('activo', true).eq('rol', 'dueno').maybeSingle();
  if (!yo) return out({ error: 'Sin permiso.' }, 403);
  if (d.accion === 'estado') return out({ listo: !!KEY });
  if (d.accion === 'prueba') {
    if (!Object.hasOwn(PLANTILLAS, String(d.plantilla))) return out({ error: 'Plantilla no válida.' }, 400);
    if (!KEY) return out({ error: 'Falta conectar el correo.' }, 503);
    const r = await manda(crypto.randomUUID(), d.plantilla, u.user.email!, { ...MUESTRA, whatsapp: await wa() }, true) as { error?: string };
    if (r.error) { console.error('prueba', r.error); return out({ error: /not verified|domain/i.test(r.error) ? 'El dominio del correo todavía no está verificado.' : 'No se pudo enviar. Intente de nuevo.' }, 502); }
    return out({ ok: true, para: u.user.email });
  }
  return out({ error: 'Acción no válida.' }, 400);
});
