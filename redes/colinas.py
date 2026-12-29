# Publicación especial del local en Colinas Mall: láminas diseñadas a mano (sin fotos reales del local todavía).
# El mall se muestra como ilustración de líneas, marcada «Ilustración de referencia»; nunca como foto.

AZ, OR, OR2 = '#071b2c', '#d9b56a', '#f0cf86'

CSS = """<style>
.cm{position:absolute;inset:0;font-family:I,Inter,sans-serif;color:#fff;background:radial-gradient(120% 80% at 80% 0%,#1f5a8e 0%,#0f3352 42%,#071b2c 100%);overflow:hidden}
.cm .gr{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:54px 54px;mask-image:linear-gradient(180deg,#000 0%,transparent 70%)}
.cm .mk{position:absolute;inset:34px;border:1.5px solid rgba(217,181,106,.55);pointer-events:none}
.cm .lg{position:absolute;left:84px;top:84px;height:58px}
.cm .nv{position:absolute;right:84px;top:86px;border:1.5px solid #d9b56a;color:#f0cf86;font-weight:600;font-size:22px;letter-spacing:.16em;padding:12px 20px;text-transform:uppercase}
.cm .ey{color:#e0b867;font-weight:600;font-size:26px;letter-spacing:.2em;text-transform:uppercase}
.cm .h1{font-weight:700;font-size:112px;letter-spacing:-.025em;line-height:1;margin-top:14px}
.cm .h2{font-weight:700;font-size:78px;letter-spacing:-.02em;line-height:1.05;margin-top:14px}
.cm .sb{font-weight:500;font-size:34px;color:#cfdeeb;margin-top:18px}
.cm .ln{width:90px;height:4px;background:#d9b56a;margin:34px 0 0}
.cm .px{font-weight:700;font-size:96px;letter-spacing:-.02em;line-height:1}
.cm .ng{display:inline-block;vertical-align:middle;margin-left:22px;border:1.5px solid #d9b56a;color:#f0cf86;font-weight:600;font-size:26px;padding:10px 18px;transform:translateY(-14px)}
.cm .il{position:absolute;color:rgba(255,255,255,.42);font-size:20px;letter-spacing:.04em}
.cm .ft{position:absolute;left:84px;right:84px;bottom:84px;display:flex;justify-content:space-between;align-items:flex-end;font-size:26px;color:#cfdeeb}
.cm .ft b{color:#fff;font-weight:600}
.cm .st{display:grid;gap:26px}
.cm .st>div{border-top:1px solid rgba(217,181,106,.45);padding-top:22px;display:flex;align-items:baseline;gap:26px}
.cm .st b{font-weight:700;font-size:84px;letter-spacing:-.02em;min-width:300px;color:#fff}
.cm .st span{font-size:32px;color:#cfdeeb;font-weight:500}
.cm .li{display:grid;gap:22px;margin-top:56px}
.cm .li>div{display:flex;align-items:center;gap:28px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);padding:26px 30px}
.cm .li svg{width:56px;height:56px;flex:none;color:#e0b867}
.cm .li b{display:block;font-size:38px;font-weight:600}
.cm .li small{display:block;font-size:26px;color:#b9cadb;margin-top:4px;font-weight:500}
.cm .tl{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:56px}
.cm .tl>div{border:1px solid rgba(217,181,106,.5);padding:52px 36px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.01))}
.cm .tl svg{width:64px;height:64px;color:#e0b867}
.cm .tl b{display:block;font-size:40px;font-weight:600;margin-top:22px}
.cm .wa{display:inline-flex;align-items:center;gap:20px;background:#d9b56a;color:#071b2c;font-weight:700;font-size:40px;padding:26px 40px;margin-top:50px}
.cm .wa svg{width:44px;height:44px}
</style>"""

def _ic(d):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{d}</svg>'

IC = dict(
    carrito=_ic('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 7H6.2"/>'),
    cine=_ic('<rect x="2.5" y="6" width="19" height="13" rx="1.5"/><path d="M2.5 10h19M7 6l2 4M12 6l2 4M17 6l2 4"/>'),
    reloj=_ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>'),
    escudo=_ic('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>'),
    plato=_ic('<path d="M3 13h18"/><path d="M5 13a7 7 0 0 1 14 0"/><path d="M12 4v2M4 17h16"/>'),
    taza=_ic('<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1 1 1.3 1 2.3M12 3.5c0 1 1 1.3 1 2.3"/>'),
    helado=_ic('<path d="M8 10a4 4 0 1 1 8 0"/><path d="M7.5 10h9L12 21z"/>'),
    bolsa=_ic('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
    wa='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.4z"/></svg>',
)

def mall(w=1080, alto=640, foco=True):
    """Ilustración de líneas de un mall de tres niveles, con el tercer nivel resaltado en dorado."""
    L = 'rgba(160,200,235,.75)'; L2 = 'rgba(160,200,235,.28)'
    g = []
    x0, x1, base = 70, 1010, 560
    niv = [(base - 130, base), (base - 260, base - 130), (base - 390, base - 260)]
    # suelo y parqueo en perspectiva
    g.append(f'<line x1="0" y1="{base}" x2="{w}" y2="{base}" stroke="{L}" stroke-width="2"/>')
    for i in range(-8, 9):
        g.append(f'<line x1="{540 + i * 40}" y1="{base + 6}" x2="{540 + i * 150}" y2="{alto}" stroke="{L2}" stroke-width="1.2"/>')
    for y in (base + 30, base + 62):
        g.append(f'<line x1="0" y1="{y}" x2="{w}" y2="{y}" stroke="{L2}" stroke-width="1"/>')
    # cuerpo
    for k, (a, b) in enumerate(niv):
        if foco and k == 2:
            g.append(f'<rect x="{x0}" y="{a}" width="{x1 - x0}" height="{b - a}" fill="rgba(217,181,106,.16)" stroke="{OR}" stroke-width="3"/>')
        else:
            g.append(f'<rect x="{x0}" y="{a}" width="{x1 - x0}" height="{b - a}" fill="rgba(255,255,255,.02)" stroke="{L}" stroke-width="2"/>')
        c = OR if (foco and k == 2) else L2
        for x in range(x0 + 47, x1, 47):
            g.append(f'<line x1="{x}" y1="{a + 14}" x2="{x}" y2="{b - 14}" stroke="{c}" stroke-width="1.2"/>')
        g.append(f'<line x1="{x0}" y1="{a + 14}" x2="{x1}" y2="{a + 14}" stroke="{c}" stroke-width="1"/>')
    top = niv[2][0]
    g.append(f'<rect x="{x0 - 14}" y="{top - 26}" width="{x1 - x0 + 28}" height="26" fill="{AZ}" stroke="{L}" stroke-width="2"/>')
    # torre central con letrero
    tx0, tx1, ttop = 400, 680, top - 150
    g.append(f'<rect x="{tx0}" y="{ttop}" width="{tx1 - tx0}" height="{base - ttop}" fill="#0b2840" stroke="{L}" stroke-width="2.4"/>')
    for x in range(tx0 + 35, tx1, 35):
        g.append(f'<line x1="{x}" y1="{ttop + 70}" x2="{x}" y2="{base - 110}" stroke="{L2}" stroke-width="1.2"/>')
    g.append(f'<rect x="{tx0 + 30}" y="{ttop + 18}" width="{tx1 - tx0 - 60}" height="40" fill="none" stroke="{OR}" stroke-width="1.6"/>')
    g.append(f'<text x="{(tx0 + tx1) / 2}" y="{ttop + 46}" fill="{OR2}" font-family="I,Inter" font-weight="600" font-size="20" letter-spacing="4" text-anchor="middle">COLINAS MALL</text>')
    # entrada
    g.append(f'<path d="M{tx0 - 30} {base - 104} H{tx1 + 30}" stroke="{OR}" stroke-width="5"/>')
    g.append(f'<rect x="{tx0 + 40}" y="{base - 100}" width="{tx1 - tx0 - 80}" height="100" fill="rgba(240,207,134,.10)" stroke="{L}" stroke-width="1.6"/>')
    g.append(f'<line x1="540" y1="{base - 100}" x2="540" y2="{base}" stroke="{L}" stroke-width="1.6"/>')
    # marcador del local
    if foco:
        mx, my = 860, niv[2][0] + 65
        g.append(f'<circle cx="{mx}" cy="{my}" r="34" fill="none" stroke="{OR2}" stroke-width="2" opacity=".55"/>')
        g.append(f'<circle cx="{mx}" cy="{my}" r="13" fill="{OR2}"/>')
        g.append(f'<line x1="{mx}" y1="{my - 13}" x2="{mx}" y2="{my - 110}" stroke="{OR2}" stroke-width="2"/>')
        g.append(f'<rect x="{mx - 150}" y="{my - 168}" width="300" height="58" fill="{OR}"/>')
        g.append(f'<text x="{mx}" y="{my - 130}" fill="{AZ}" font-family="I,Inter" font-weight="700" font-size="22" letter-spacing="1" text-anchor="middle">SU LOCAL · NIVEL 3</text>')
    # palmas estilizadas
    for px, s in ((30, 1), (1050, 1), (300, .8), (780, .8)):
        h = 150 * s
        g.append(f'<line x1="{px}" y1="{base}" x2="{px}" y2="{base - h}" stroke="{L}" stroke-width="2"/>')
        for dx, dy in ((-46, 14), (46, 14), (-30, -10), (30, -10), (0, -26)):
            g.append(f'<path d="M{px} {base - h} q{dx * .5 * s} {(dy - 22) * s} {dx * s} {dy * s}" stroke="{L}" stroke-width="2" fill="none"/>')
    return f'<svg viewBox="0 0 {w} {alto}" width="{w}" height="{alto}" style="display:block">{"".join(g)}</svg>'

def _base(cont, h, logo=True, nueva=False):
    ext = ('<img class="lg" src="logo_blanco.svg">' if logo else '') + ('<div class="nv">Nueva propiedad</div>' if nueva else '')
    return CSS + f'<div class="cm"><div class="gr"></div><div class="mk"></div>{ext}{cont}</div>'

def portada(h=False):
    if h:
        return _base(f'''<div style="position:absolute;left:84px;top:250px"><div class="ey">Local comercial en venta</div><div class="h1">Colinas Mall</div><div class="sb">Tercer nivel · Área de comida · 84 m²</div></div>
<div style="position:absolute;left:0;top:640px">{mall()}</div><div class="il" style="right:84px;top:1290px">Ilustración de referencia</div>
<div style="position:absolute;left:84px;bottom:250px"><span class="px">US$165,000</span><span class="ng">Negociable</span></div>
<div class="ft"><span>Avenida 27 de Febrero, <b>Santiago</b></span><span><b>soydueno.com</b></span></div>''', h, nueva=True)
    return _base(f'''<div style="position:absolute;left:84px;top:190px"><div class="ey">Local comercial en venta</div><div class="h1">Colinas Mall</div><div class="sb">Tercer nivel · Área de comida · 84 m²</div></div>
<div style="position:absolute;left:54px;top:430px;width:972px;height:576px">{mall().replace('width="1080" height="640"', 'width="972" height="576"')}</div><div class="il" style="right:84px;top:1012px">Ilustración de referencia</div>
<div style="position:absolute;left:84px;bottom:150px"><span class="px">US$165,000</span><span class="ng">Negociable</span></div>
<div class="ft"><span>Avenida 27 de Febrero, <b>Santiago</b></span><span><b>soydueno.com</b></span></div>''', h, nueva=True)

def local():
    return _base(f'''<div style="position:absolute;left:84px;top:300px;right:84px"><div class="ey">El local</div><div class="h2">Un punto de comida<br>listo para trabajar.</div>
<div class="st" style="margin-top:60px"><div><b>84 m²</b><span>De espacio comercial</span></div><div><b>Nivel 3</b><span>En el área de comida</span></div><div><b>US$165K</b><span>Precio negociable</span></div></div></div>
<div class="ft"><span>Local comercial · <b>Colinas Mall</b></span><span>2 / 6</span></div>''', False)

def el_mall():
    it = [('carrito', 'Supermercado Jumbo', 'En el mismo mall'), ('cine', 'Caribbean Cinemas', 'En el mismo mall'),
          ('reloj', 'Abierto todos los días', 'De 7:00 a. m. a 11:00 p. m.'), ('escudo', 'Parqueo amplio y seguridad', 'Para sus clientes')]
    li = ''.join(f'<div>{IC[i]}<div><b>{t}</b><small>{s}</small></div></div>' for i, t, s in it)
    return _base(f'''<div style="position:absolute;left:84px;top:200px;right:84px"><div class="ey">El mall</div><div class="h2">Clientes que ya<br>vienen solos.</div><div class="li">{li}</div></div>
<div class="ft"><span>Avenida 27 de Febrero, <b>Santiago</b></span><span>3 / 6</span></div>''', False)

def ideal():
    it = [('plato', 'Restaurante'), ('taza', 'Cafetería'), ('helado', 'Heladería'), ('bolsa', 'Comida rápida')]
    tl = ''.join(f'<div>{IC[i]}<b>{t}</b></div>' for i, t in it)
    return _base(f'''<div style="position:absolute;left:84px;top:280px;right:84px"><div class="ey">Ideal para</div><div class="h2">Su próximo negocio<br>de comida.</div><div class="tl">{tl}</div></div>
<div class="ft"><span>Tercer nivel · <b>Área de comida</b></span><span>4 / 6</span></div>''', False)

def vista():
    return _base(f'''<div style="position:absolute;left:84px;top:200px;right:84px"><div class="ey">Ubicación</div><div class="h2">En el tercer nivel,<br>donde se come.</div></div>
<div style="position:absolute;left:0;top:560px">{mall()}</div><div class="il" style="right:84px;top:1150px">Ilustración de referencia</div>
<div class="ft"><span>Colinas Mall · <b>Santiago</b></span><span>5 / 6</span></div>''', False)

def cierre(h=False):
    top = 700 if h else 330
    return _base(f'''<div style="position:absolute;left:84px;right:84px;top:{top}px"><div class="ey">Agende su visita</div><div class="h2">Local comercial<br>en Colinas Mall</div><div class="ln"></div>
<div style="margin-top:44px"><span class="px">US$165,000</span><span class="ng">Negociable</span></div>
<div class="wa">{IC['wa']}809-857-6995</div></div>
<div class="ft"><span><b>soydueno.com</b></span><span>@soyduenord</span></div>''', h)

def carrusel():
    return [dict(v='libre', html=x) for x in (portada(), local(), el_mall(), ideal(), vista(), cierre())]

def historias():
    return [dict(v='libre', html=portada(True)), dict(v='libre', html=cierre(True))]

CAPTION = ('Nueva propiedad en Soy Dueño: local comercial en Colinas Mall, Santiago.\n\n'
           'US$165,000, precio negociable.\n\n'
           '• 84 m² en el tercer nivel, en el área de comida.\n'
           '• En el mismo mall que el Supermercado Jumbo y Caribbean Cinemas.\n'
           '• Abierto todos los días, de 7:00 a. m. a 11:00 p. m., con parqueo amplio y seguridad.\n'
           '• Ideal para restaurante, cafetería, heladería o comida rápida.\n\n'
           'Avenida 27 de Febrero, Santiago.\n\n'
           'Vea los detalles en soydueno.com o escríbanos por WhatsApp al 809-857-6995 para agendar su visita.\n\n'
           'La imagen del mall es una ilustración de referencia.\n\n'
           '#LocalComercial #ColinasMall #SantiagoRD #InversiónRD #SoyDueño')
