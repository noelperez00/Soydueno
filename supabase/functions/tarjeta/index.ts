// Tarjeta premium para compartir una propiedad (1200 × 630), en JPEG.
import { Image } from 'https://deno.land/x/imagescript@1.3.0/mod.ts';

const W = 1200, H = 630;
const NAVY = [12, 47, 72], BLUE = [20, 95, 156], SKY = [156, 195, 227];
const rgba = (c, a = 255) => Image.rgbaToColor(c[0], c[1], c[2], a);

function cubre(img, w, h) {
  const r = Math.max(w / img.width, h / img.height);
  const nw = Math.ceil(img.width * r), nh = Math.ceil(img.height * r);
  img.resize(nw, nh);
  img.crop(Math.floor((nw - w) / 2), Math.floor((nh - h) / 2), w, h);
  return img;
}
async function texto(f, size, t, color) { return await Image.renderText(f, size, t, color); }
async function ancho(f, size, t) { return (await Image.renderText(f, size, t, 0xffffffff)).width; }
async function corta(f, size, t, max) {
  if (await ancho(f, size, t) <= max) return [t];
  const P = t.split(' '), L = []; let a = '';
  for (const p of P) { const b = a ? a + ' ' + p : p; if (await ancho(f, size, b) > max && a) { L.push(a); a = p; } else a = b; }
  if (a) L.push(a);
  if (L.length > 2) { L.length = 2; while (await ancho(f, size, L[1] + '…') > max && L[1].includes(' ')) L[1] = L[1].slice(0, L[1].lastIndexOf(' ')); L[1] += '…'; }
  return L;
}
function rect(img, x, y, w, h, color) { img.drawBox(x, y, w, h, color); }
function pill(img, x, y, w, h, color) {
  const r = h / 2, p = new Image(Math.round(w), h);
  p.drawBox(r, 0, Math.round(w - 2 * r), h, color);
  p.drawCircle(r, r, r, color); p.drawCircle(Math.round(w - r), r, r, color);
  img.composite(p, x, y);
}

export async function tarjeta(d, F) {
  const c = new Image(W, H).fill(rgba(NAVY));
  // Foto a la derecha, con fundido hacia el azul marino.
  const PX = 470;
  if (d.foto) {
    try { const f = cubre(await Image.decode(d.foto), W - PX + 60, H); c.composite(f, PX - 60, 0); } catch {}
  }
  const fade = new Image(320, H);
  for (let x = 0; x < 320; x++) { const a = Math.round(255 * Math.pow(1 - x / 320, 1.6)); fade.drawBox(x, 0, 1, H, rgba(NAVY, a)); }
  c.composite(fade, PX - 60, 0);
  // Velo inferior suave para el pie.
  const pie = new Image(W, 120);
  for (let y = 0; y < 120; y++) pie.drawBox(0, y, W, 1, rgba(NAVY, Math.round(230 * (y / 120))));
  c.composite(pie, 0, H - 120);
  // Marca.
  const X = 56;
  if (F.logo) c.composite(await Image.decode(F.logo), X - 6, 34);
  rect(c, X, 140, 64, 4, rgba(BLUE));
  // Etiqueta.
  let y = 172;
  if (d.chip) {
    const t = await texto(F.semi, 19, d.chip, rgba([255, 255, 255]));
    pill(c, X, y, t.width + 36, 40, rgba(BLUE)); c.composite(t, X + 18, y + 9); y += 62;
  } else y += 18;
  // Título (hasta 2 líneas).
  for (const l of await corta(F.bold, 46, d.titulo, 400)) { c.composite(await texto(F.bold, 46, l, rgba([255, 255, 255])), X, y); y += 56; }
  // Lugar.
  c.composite(await texto(F.med, 22, d.lugar, rgba(SKY)), X, y + 4); y += 52;
  // Precio.
  if (d.antes) { c.composite(await texto(F.med, 20, d.antes, rgba(SKY)), X, y); y += 28; }
  let ps = 58; while (ps > 36 && await ancho(F.bold, ps, d.precio) > 400) ps -= 2;
  c.composite(await texto(F.bold, ps, d.precio, rgba([255, 255, 255])), X, y + (58 - ps)); y += 72;
  if (d.linea2) { c.composite(await texto(F.semi, 22, d.linea2, rgba(SKY)), X, y); y += 40; }
  // Datos.
  if (d.datos?.length) {
    let x = X;
    for (const t of d.datos.slice(0, 3)) {
      const im = await texto(F.semi, 20, t, rgba([255, 255, 255]));
      pill(c, x, y, im.width + 32, 40, rgba([255, 255, 255], 34)); c.composite(im, x + 16, y + 10); x += im.width + 44;
    }
  }
  // Pie.
  c.composite(await texto(F.semi, 20, 'soydueno.com', rgba([255, 255, 255])), X, H - 50);
  return await c.encodeJPEG(86);
}


// Tarjeta de lista (portada, provincia, sector, zona, selección, guía): texto a la izquierda y mosaico de 3 fotos.
export async function tarjetaLista(d, F) {
  const c = new Image(W, H).fill(rgba(NAVY));
  const PX = 500, RW = W - PX + 40, G = 6;
  const fotos = d.fotos.filter(Boolean);
  const pon = async (b, x, y, w, h) => { try { c.composite(cubre(await Image.decode(b), w, h), x, y); } catch {} };
  if (fotos.length >= 3) {
    const h1 = 386, h2 = H - h1 - G, w2 = Math.floor((RW - G) / 2);
    await pon(fotos[0], PX - 40, 0, RW, h1);
    await pon(fotos[1], PX - 40, h1 + G, w2, h2);
    await pon(fotos[2], PX - 40 + w2 + G, h1 + G, RW - w2 - G, h2);
  } else if (fotos.length) await pon(fotos[0], PX - 40, 0, RW, H);
  const fade = new Image(300, H);
  for (let x = 0; x < 300; x++) { const a = Math.round(255 * Math.pow(1 - x / 300, 1.6)); fade.drawBox(x, 0, 1, H, rgba(NAVY, a)); }
  c.composite(fade, PX - 40, 0);
  const X = 56;
  if (F.logo) c.composite(await Image.decode(F.logo), X - 6, 34);
  rect(c, X, 140, 64, 4, rgba(BLUE));
  let y = 172;
  if (d.chip) { const t = await texto(F.semi, 19, d.chip, rgba([255, 255, 255])); pill(c, X, y, t.width + 36, 40, rgba(BLUE)); c.composite(t, X + 18, y + 9); y += 62; } else y += 18;
  let ts = 46; while (ts > 34 && (await corta(F.bold, ts, d.titulo, 420)).length > 2) ts -= 2;
  for (const l of await corta(F.bold, ts, d.titulo, 420)) { c.composite(await texto(F.bold, ts, l, rgba([255, 255, 255])), X, y); y += ts + 10; }
  y += 6;
  if (d.precio) { let ps = 40; while (ps > 28 && await ancho(F.bold, ps, d.precio) > 420) ps -= 2; c.composite(await texto(F.bold, ps, d.precio, rgba([255, 255, 255])), X, y); y += ps + 18; }
  if (d.sub) for (const l of await corta(F.med, 22, d.sub, 420)) { c.composite(await texto(F.med, 22, l, rgba(SKY)), X, y); y += 30; }
  c.composite(await texto(F.semi, 20, 'soydueno.com', rgba([255, 255, 255])), X, H - 50);
  return await c.encodeJPEG(86);
}

// --- Servicio: GET ?id=… devuelve la tarjeta JPEG de la propiedad ---
const URL_SB = Deno.env.get('SUPABASE_URL')!, KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const R = 'https://soydueno.com/og-recursos/';
let F: any = null;
const recursos = async () => F || (F = Object.fromEntries(await Promise.all([['bold', 'in-Bold.ttf'], ['semi', 'in-SemiBold.ttf'], ['med', 'in-Medium.ttf'], ['logo', 'logo.png']].map(async ([k, f]) => [k, new Uint8Array(await (await fetch(R + f)).arrayBuffer())]))));
const rest = (p: string) => fetch(URL_SB + '/rest/v1/' + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(r => r.ok ? r.json() : []);
const usd = (n: number) => 'US$' + Math.round(n).toLocaleString('en-US');
const SIN = /^(solar|terreno|local|nave|finca)/i;
const okFoto = (f: string) => /^(https:\/\/soydueno\.com)?\/img\/[a-z0-9\/_.-]{1,120}$/i.test(f) || /^https:\/\/iupuqxexefuypcypdpil\.supabase\.co\/storage\/v1\/object\/public\/[a-z0-9\/_.-]{1,160}$/i.test(f);
const trae = async (f: string) => { try { return new Uint8Array(await (await fetch(new URL(f, 'https://soydueno.com').href)).arrayBuffer()); } catch { return null; } };
Deno.serve(async req => {
  const q = new URL(req.url).searchParams;
  if (q.get('lista') === '1') {
    const lim = (x: string | null, n: number) => (x || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
    const fotos = await Promise.all((q.get('f') || '').split(',').filter(okFoto).slice(0, 3).map(trae));
    const jpg = await tarjetaLista({ chip: lim(q.get('c'), 40), titulo: lim(q.get('t'), 90) || 'Soy Dueño', precio: lim(q.get('p'), 30), sub: lim(q.get('s'), 110), fotos }, await recursos());
    return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
  }
  const id = q.get('id') || '';
  if (!/^[a-z0-9-]{3,90}$/.test(id)) return new Response('id', { status: 400 });
  const [[p], T] = await Promise.all([rest('catalogo?select=id,title,type,sector,city,prov,zone,price,m2,beds,baths,park,amen,foto,unidades,pso,neg,status,plan,prd&id=eq.' + id), rest('tasas_bancos?select=tasa,deuda,moneda&moneda=eq.USD')]);
  if (!p) return new Response('no', { status: 404 });
  const libres = (p.unidades || []).filter((u: any) => u.s === 'D');
  const v = +p.price || 0, sin = SIN.test(p.type || '');
  let linea2 = '';
  const tar = +p.m2 >= 62886 ? Math.round(+p.m2 / 628.86) : 0; // terrenos grandes: precio por tarea
  if (+p.prd && tar) linea2 = 'RD$' + Math.round(+p.prd / tar).toLocaleString('en-US') + ' la tarea';
  else if (+p.prd && +p.m2) linea2 = 'RD$' + Math.round(+p.prd / +p.m2).toLocaleString('en-US') + ' el m²';
  else if (v && (sin || p.pso) && +p.m2) linea2 = usd(v / +p.m2) + ' el m²';
  else if (v) {
    const S = T.reduce((s: number, x: any) => s + +x.deuda, 0), t = S ? Math.round(T.reduce((s: number, x: any) => s + x.tasa * x.deuda, 0) / S * 100) / 100 : 8.78;
    const n = (+p.plan?.firma || 0) + (+p.plan?.obra || 0), ip = Math.max(20, n > 0 && n < 100 ? n : 0); // inicial del proyecto, mínimo 20 %
    const K = v * (1 - ip / 100), r = t / 1200, c = K * r / (1 - Math.pow(1 + r, -240));
    linea2 = 'Cuota estimada ' + usd(c) + ' al mes';
  }
  const datos: string[] = [];
  if (+p.beds) datos.push(p.beds + (+p.beds === 1 ? ' hab.' : ' hab.'));
  if (+p.baths) datos.push(String(+p.baths).replace(/\.5$/, '½') + (+p.baths === 1 ? ' baño' : ' baños'));
  if (tar) datos.push(tar.toLocaleString('en-US') + ' tareas');
  else if (+p.m2) datos.push(Number(p.m2).toLocaleString('en-US') + ' m²');
  for (const a of p.amen || []) if (datos.length < 3 && a.length <= 14) datos.push(a);
  const lugar = [p.sector || p.zone, p.prov].filter(Boolean).join(', ');
  const tipo = p.title.toLowerCase().startsWith('penthouse') ? 'Penthouse' : p.type;
  const f = await recursos();
  let foto: Uint8Array | null = null;
  try { if (p.foto) foto = new Uint8Array(await (await fetch(new URL(p.foto, 'https://soydueno.com').href)).arrayBuffer()); } catch { foto = null; }
  const jpg = await tarjeta({ foto, chip: [tipo, p.sector].filter(Boolean).join(' · '), titulo: p.title, lugar,
    precio: +p.prd ? 'RD$' + Math.round(+p.prd).toLocaleString('en-US') : v ? (libres.length > 1 ? 'Desde ' : '') + usd(v) : 'Consultar precio', antes: p.status === 'Reservada' ? 'Reservada' : (p.neg ? 'Precio negociable' : ''), linea2, datos,
    pie: sin ? 'Fotos, ubicación y visita' : 'Fotos, cuota y visita' }, f);
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
});
