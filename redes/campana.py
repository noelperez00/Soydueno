"""Instagram de Soy Dueño: arma y publica cada pieza del día con las propiedades reales de soydueno.com.

Uso: python redes/campana.py <pieza>
  historia_propiedad   8:40 AM  Historia: la propiedad del día
  carrusel_propiedad  10:15 AM  Carrusel: la propiedad del día (portada, fotos, ficha y contacto)
  historia_dato        1:20 PM  Historia: «Santiago crece», una cifra de la ciudad (alterna los temas)
  post_tarde           4:10 PM  Lunes, miércoles y viernes: «Lo que está pasando en Santiago». Martes y jueves: zonas en desarrollo. Fin de semana: otra propiedad
  reel_propiedad       7:05 PM  Reel con las fotos de otra propiedad
  historia_noche       9:00 PM  Historia: otra propiedad (o las unidades disponibles de un proyecto)
Cada pieza sale una sola vez al día (FORZAR=1 para repetir). SOLO_ARMAR=1 arma sin publicar.
Las propiedades rotan cada día; una misma propiedad no se repite en dos piezas del mismo día.
"""
import re, datetime, json, os, subprocess, sys, time, urllib.parse, urllib.request, zoneinfo

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
SAL = os.path.join(AQUI, 'salida'); PL = os.path.join(AQUI, 'plantilla')
SB = 'https://iupuqxexefuypcypdpil.supabase.co'
CLAVE = 'sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn'  # clave pública del sitio (solo lectura del catálogo)
SUBIR = SB + '/functions/v1/redes-subir'
PUBLICO = SB + '/storage/v1/object/public/redes/'
SITIO = 'https://soydueno.com'
RD = zoneinfo.ZoneInfo('America/Santo_Domingo')
INICIO = datetime.date(2026, 12, 21)
WA = '809-857-6995'
TAGS = '\n\n#SoyDueño #BienesRaíces #SantiagoRD #InversiónInmobiliaria #RepúblicaDominicana'
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
OBRA = ('En planos', 'En construcción')

def hoy():
    return datetime.datetime.now(RD).date()

def k_dia():
    return (hoy() - INICIO).days

def pedir(url, data=None, headers=None, metodo=None, salir=True):
    r = urllib.request.Request(url, data=data, headers=headers or {}, method=metodo)
    try:
        return json.load(urllib.request.urlopen(r, timeout=120))
    except urllib.error.HTTPError as e:
        msg = f'Error {e.code} en {url.split("?")[0]}: {e.read().decode()[:400]}'
        if salir: sys.exit(msg)
        raise RuntimeError(msg)

# ───────── Datos ─────────
def catalogo():
    campos = 'id,title,type,price,prd,beds,baths,park,m2,city,sector,fotos,estado,entrega,unidades,status,rev,pso,exc,cats,at,plan,amen,desc,neg,ben,cer'
    L = pedir(f'{SB}/rest/v1/catalogo?select={campos}&order=id', headers={'apikey': CLAVE, 'Authorization': 'Bearer ' + CLAVE})
    fuera = json.load(open(os.path.join(RAIZ, 'redes', 'fuera.json'))).get('ids', {})  # sin fotos buenas todavía
    L = [p for p in L if p.get('fotos') and p.get('status') != 'Vendida' and p['id'] not in fuera]
    for p in L:
        p['fotos'] = [f if f.startswith('http') else SITIO + f for f in p['fotos']]
    return L

def guias():
    js = "import('./src/guias.js').then(m=>console.log(JSON.stringify(m.GUIAS)))"
    return json.loads(subprocess.run(['node', '--no-warnings', '-e', js], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)

def usd(v):
    return f'US${float(v):,.0f}'

def disp(p):
    return [u for u in (p.get('unidades') or []) if u.get('s') == 'D' and u.get('p')]

def rd(v):
    return f'RD${float(v):,.0f}'

def precio(p):
    if p.get('prd'): return rd(p['prd'])  # se vende en pesos
    if p.get('pso') and p.get('price') and float(p.get('m2') or 0) > 0:
        return f'{usd(round(float(p["price"]) / float(p["m2"])))} el m²'
    U = disp(p)
    if U: return 'Desde ' + usd(min(float(u['p']) for u in U))
    return usd(p['price']) if p.get('price') else 'Precio a consultar'

def lugar(p):
    return ', '.join(x for x in (p.get('sector'), p.get('city')) if x)

def es_solar(p):
    return (p.get('type') or '').lower() in ('solar', 'terreno', 'solares')

def m2txt(p):
    if p.get('prd') and float(p.get('m2') or 0) > 0:
        m2 = float(p['m2']); t = round(m2 / 628.86)
        return f'{rd(float(p["prd"]) / t)} la tarea' if m2 >= 62886 else (f'{rd(float(p["prd"]) / m2)} el m²' if es_solar(p) else '')
    if es_solar(p) and not p.get('pso') and p.get('price') and float(p.get('m2') or 0) > 0 and not disp(p):
        return f'{usd(float(p["price"]) / float(p["m2"]))} el m²'
    return ''

def entrega(p):
    v = p.get('entrega') or ''
    if len(v) >= 7 and v[4] == '-':
        return f'{MESES[int(v[5:7]) - 1]} de {v[:4]}'
    return ''

# Cuota referencial, igual que soydueno.com: tasa promedio ponderada de la Superintendencia de Bancos
# (octubre de 2026: 8.78 % en dólares y 11.71 % en pesos), 20 años, inicial de 20 % o la del plan si es mayor.
TASA = {'USD': 8.78, 'DOP': 11.71}; TASA_MES = 'octubre de 2026'; ANOS = 20

def base(p):
    if p.get('prd'): return float(p['prd'])
    U = disp(p)
    if U: return min(float(u['p']) for u in U)
    return float(p['price']) if p.get('price') else 0

def ini_pct(p):
    q = p.get('plan') or {}
    n = float(q.get('firma') or 0) + float(q.get('obra') or 0)
    return max(20.0, n if 0 < n < 100 else 0)

def cuota(p):
    if es_solar(p) or p.get('pso') or (p.get('type') or '').lower() in ('local', 'nave', 'finca'): return None
    v = base(p)
    if not v: return None
    K = v * (1 - ini_pct(p) / 100); r = TASA['DOP' if p.get('prd') else 'USD'] / 100 / 12; n = ANOS * 12
    return K * r / (1 - (1 + r) ** -n)

def mon(p, v):
    return rd(v) if p.get('prd') else usd(v)

def cuota_txt(p):
    c = cuota(p)
    return mon(p, c) if c else ''

def urgencia(p):
    U = disp(p)
    if 0 < len(U) <= 3: return 'Última unidad' if len(U) == 1 else f'Quedan {len(U)} unidades'
    return ''

def plan_slide(p):
    c = cuota(p)
    if not c: return None
    v = base(p); i = ini_pct(p); q = p.get('plan') or {}
    F = []
    if float(q.get('reserva') or 0): F.append(('Separación', 'Para reservar la unidad', usd(float(q['reserva']))))
    F.append((f'Inicial de {i:g} %', 'Antes de la entrega' if p.get('estado') in OBRA else 'Al firmar', mon(p, v * i / 100)))
    F.append(('Cuota estimada', f'Préstamo a {ANOS} años', mon(p, c) + ' al mes'))
    pie = (f'Cuota referencial con la tasa promedio de {TASA["DOP" if p.get("prd") else "USD"]:.2f} % en '
           f'{"pesos" if p.get("prd") else "dólares"} (Superintendencia de Bancos, {TASA_MES}). No es una oferta de crédito.')
    return dict(v='plan', ey='¿Cuánto necesita?', titulo=p['title'], precio=('Desde ' if disp(p) else '') + mon(p, v), filas=F, pie=pie)

def beneficios(p):
    """Facilidades vigentes que el dueño ofrece (por ejemplo, recibir vehículos como parte del inicial)."""
    h = hoy().isoformat()
    return [b['t'].strip().rstrip('.') for b in (p.get('ben') or []) if isinstance(b, dict) and (b.get('t') or '').strip() and (not b.get('hasta') or b['hasta'] >= h)]

def amplio(p):
    m, n = float(p.get('m2') or 0), int(p.get('beds') or 0)
    return f'Amplios espacios: {m:,.0f} m² y {n} habitaciones' if m >= 170 and n >= 3 and not es_solar(p) else ''

def gancho(p, salto=0):
    """Frase de impacto para la portada y el texto. Solo usa datos reales de la propiedad."""
    c = cuota_txt(p); zona = p.get('sector') or p.get('city') or 'Santiago'
    if urgencia(p): return urgencia(p) + '.'
    if beneficios(p): return beneficios(p)[0] + '.'
    if not c:
        return f'Invierta en tierra en {zona}.' if es_solar(p) else f'Su próxima propiedad en {zona}.'
    v = base(p) * ini_pct(p) / 100
    G = ['Su nuevo hogar le espera.', f'Inicial desde {mon(p, v)}.', f'Viva en {zona}.', f'Su próxima inversión en {zona}.']  # la cuota ya va en el recuadro: no se repite
    return G[(k_dia() + salto) % len(G)]

def chip(p):
    if p.get('estado') in OBRA:
        en = entrega(p)
        return (p['estado'] + (f' · Entrega {en}' if en else ''), 'am')
    if p.get('estado') == 'Lista' and not es_solar(p):
        return ('Lista para entregar', 'v')
    return (p.get('type') or 'Propiedad', '')

def det(p):
    x = []
    n = int(p.get('beds') or 0)
    if n: x.append(f'{n} habitaci{"ón" if n == 1 else "ones"}')
    b = float(p.get('baths') or 0)
    if b: x.append(f'{b:g} baño{"" if b == 1 else "s"}'.replace('.5', '½'))
    m = float(p.get('m2') or 0)
    if p.get('pso') and m: return f'Se vende por solares · Terreno completo de {m:,.0f} m²'
    if m: x.append(('Desde ' if disp(p) and not es_solar(p) else '') + f'{m:,.0f} m²')
    return ' · '.join(x)

def datos(p):
    d = []
    if int(p.get('beds') or 0): d.append(('Habitaciones', str(int(p['beds']))))
    if float(p.get('baths') or 0): d.append(('Baños', f'{float(p["baths"]):g}'.replace('.5', '½')))
    if int(p.get('park') or 0): d.append(('Parqueos', str(int(p['park']))))
    if float(p.get('m2') or 0): d.append(('Área' + (' desde' if disp(p) and not es_solar(p) else ''), f'{float(p["m2"]):,.0f} m²'))
    if m2txt(p): d.append(('Precio por m²', m2txt(p).replace(' el m²', '')))
    if p.get('estado') in OBRA: d.append(('Estado de la obra', p['estado']))
    elif p.get('estado') == 'Lista': d.append(('Estado', 'Lista para entregar'))
    if entrega(p): d.append(('Entrega prevista', entrega(p).capitalize()))
    return d[:6]

def fecha_txt(iso):
    y, m, d = iso[:10].split('-')
    return f'{int(d)} de {MESES[int(m) - 1]} de {y}'

def nota(p):
    t = 'Precios y disponibilidad sujetos a cambio.'
    if p.get('rev'): t += f' Disponibilidad revisada el {fecha_txt(p["rev"])}.'
    if p.get('estado') in OBRA: t += ' Imágenes de referencia: la obra aún no está terminada.'
    return t

def elegir(L, salto, usadas=()):
    """Propiedad del día para una pieza: rota cada día y evita las que ya salieron hoy en otra pieza."""
    n = len(L)
    for i in range(n):
        p = L[(k_dia() + salto + i) % n]
        if p['id'] not in usadas: return p
    return L[(k_dia() + salto) % n]

def specs(p):
    x = []
    n = int(p.get('beds') or 0)
    if n: x.append((str(n), 'Habitaci' + ('ón' if n == 1 else 'ones')))
    b = float(p.get('baths') or 0)
    if b: x.append((f'{b:g}'.replace('.5', '½'), 'Baño' + ('' if b == 1 else 's')))
    m = float(p.get('m2') or 0)
    if m: x.append((f'{m:,.0f}', 'm²' + (' (desde)' if disp(p) and not es_solar(p) else (' en total' if p.get('pso') else ''))))
    return x[:3]

def portada(p):
    c, cc = chip(p)
    pre, pr = '', precio(p)
    if pr.startswith('Desde '): pre, pr = 'Desde', pr[6:]
    elif p.get('pso'): pre = 'Venta por solares'
    elif m2txt(p): pre = m2txt(p)
    return dict(v='portada', foto=p['fotos'][0], titulo=p['title'], lugar=lugar(p), precio=pr, pre=pre, specs=specs(p),
                ey=f'En venta · {p.get("type") or "Propiedad"}', chip=c if cc else '', chipc=cc,
                cuota=cuota_txt(p), cn=f'{ini_pct(p):g} % de inicial · {ANOS} años', urg=urgencia(p), gancho=gancho(p))

# Espacios que se buscan en la descripción de la propiedad (solo se listan si la descripción los menciona).
ESPACIOS = [(r'\bsala\b', 'Sala'), (r'\bcomedor\b', 'Comedor'), (r'cocina con isla|isla de cocina|isla central', 'Cocina con isla'),
            (r'\bcocina\b', 'Cocina'), (r'estar familiar|family room|\bestudio\b', 'Estudio o estar familiar'),
            (r'vestidor|walk[- ]?in', 'Vestidor'), (r'cuarto de servicio|habitaci[oó]n de servicio', 'Cuarto de servicio'),
            (r'[aá]rea de lavado|lavander[ií]a', 'Área de lavado'), (r'\bbalc[oó]n', 'Balcón'), (r'\bterraza', 'Terraza'),
            (r'\bpatio\b', 'Patio')]

def espacios(p):
    import re as _re
    d = (p.get('desc') or '').lower(); L = []
    frases = _re.split(r'(?<=[.;])\s+', d)
    # Terraza y patio solo si son del apartamento: no las comunes, del techo o de algunas unidades.
    ajeno = r'com[uú]n|rooftop|techo|azotea|bbq|derecho a|una unidad|algunas|los del (primer|segundo|tercer|cuarto|[uú]ltimo) nivel'
    for pat, nom in ESPACIOS:
        if nom == 'Cocina' and 'Cocina con isla' in L: continue
        F = [f for f in frases if _re.search(pat, f) and not _re.search(r'\b(sin|no tiene)\s+(?:' + pat + ')', f)]
        if nom in ('Terraza', 'Patio'): F = [f for f in F if not _re.search(ajeno, f)]
        if F: L.append(nom)
    # Toda vivienda tiene sala, comedor, cocina y área de lavado (indicación de Noel, 22 dic 2026).
    if not es_solar(p) and (p.get('type') or '').lower() not in ('local', 'nave', 'oficina', 'finca'):
        base = ['Sala', 'Comedor', 'Cocina', 'Área de lavado']
        coc = 'Cocina con isla' in L
        L = [x for x in base if not (x == 'Cocina' and coc)] + [x for x in L if x not in base]
        if coc: L.insert(2, L.pop(L.index('Cocina con isla')))
    return L

def caption(p):
    """Texto ordenado como ficha: distribución, proyecto, precio y facilidades de pago con la cuenta completa."""
    c = cuota(p); tp = p.get('type') or 'Propiedad'
    t = f'{gancho(p)}\n\n{p["title"]}\n{tp} en {lugar(p)}.' + (f'\n{amplio(p)}.' if amplio(p) else '')
    D = []
    n = int(p.get('beds') or 0)
    if n: D.append(f'{n} habitaci{"ón" if n == 1 else "ones"}')
    b = float(p.get('baths') or 0)
    if b: D.append(f'{b:g}'.replace('.5', '½') + f' baño{"" if b == 1 else "s"}')
    D += espacios(p)
    k = int(p.get('park') or 0)
    if k: D.append(f'{k} parqueo{"" if k == 1 else "s"}')
    m = float(p.get('m2') or 0)
    if m: D.append(('Desde ' if disp(p) and not es_solar(p) else '') + f'{m:,.0f} m²' + (f' ({m2txt(p)})' if m2txt(p) else ''))
    if p.get('estado') == 'Lista' and not es_solar(p): D.append('Lista para entregar')
    elif p.get('estado') in OBRA: D.append(p['estado'] + (f', entrega prevista para {entrega(p)}' if entrega(p) else ''))
    if D: t += '\n\nDistribución:\n' + '\n'.join('• ' + x for x in D)
    A = [a.strip() for a in (p.get('amen') or []) if isinstance(a, str) and a.strip()][:6]
    if A: t += '\n\nCaracterísticas del proyecto:\n' + '\n'.join('• ' + x for x in A)
    U = disp(p)
    t += f'\n\nPrecio: {precio(p)}' + (' (negociable)' if p.get('neg') else '')
    if U:
        t += f'\nUnidades disponibles: {len(U)}'
        if len(U) <= 4: t += '\n' + '\n'.join(f'• {u["n"]}: {usd(u["p"])}' for u in U)
    if c:
        v = base(p); i_ = ini_pct(p); q = p.get('plan') or {}; tasa = TASA['DOP' if p.get('prd') else 'USD']
        F = list(beneficios(p))
        if float(q.get('reserva') or 0): F.append(f'Separación: {usd(float(q["reserva"]))} (se descuenta del inicial)')
        F += [f'Inicial ({i_:g} %): {mon(p, v * i_ / 100)}', f'Financiamiento ({100 - i_:g} %): {mon(p, v * (1 - i_ / 100))}',
              f'Tasa referencial: {tasa:.2f} % anual', f'Plazo: {ANOS} años', f'Cuota mensual aproximada: {mon(p, c)}']
        t += ('\n\nFacilidades de pago' + (' (unidad de menor precio)' if len(U) > 1 else '') + ':\n' + '\n'.join('• ' + x for x in F)
              + f'\nTasa promedio de la Superintendencia de Bancos ({TASA_MES}). No es una oferta de crédito.')
    t += '\n\n' + llamado(p)
    t += '\n\n' + a_la_web(p) + f'\nVisitas privadas por WhatsApp: {WA}'
    return t + TAGS

def a_la_web(p):
    """Una razón concreta para entrar a la página (cambia cada día y por propiedad)."""
    ciu = p.get('city') or 'Santiago'
    R = ['Calcule su cuota exacta con su propia inicial en soydueno.com · enlace en la biografía.',
         'Todas las fotos, los planos y las unidades disponibles con su precio, en soydueno.com · enlace en la biografía.',
         f'Compare esta propiedad con otras opciones en {ciu} en soydueno.com · enlace en la biografía.']
    return R[(k_dia() + sum(map(ord, p['id']))) % len(R)]

def llamado(p):
    """Invitación directa al público; cambia cada día para que no suene a plantilla."""
    zona = p.get('sector') or p.get('city') or 'Santiago'
    L = ['Le invitamos a conocerlo en persona. Coordinamos su visita privada esta misma semana.',
         'Solicite su plan de pago personalizado por mensaje directo.',
         'Atención personalizada en cada paso: banco, abogado y firma.',
         f'Visitas privadas en {zona}, con cita previa.',
         '¿Dudas sobre el préstamo o la inicial? Le asesoramos por mensaje directo.']
    return L[(k_dia() + len(p['id'])) % len(L)]


def carrusel_de(p):
    S = [portada(p)]
    if plan_slide(p): S.append(plan_slide(p))
    A = ([amplio(p)] if amplio(p) else []) + beneficios(p) + (['Precio negociable'] if p.get('neg') else [])
    A = (A + [a for a in (p.get('amen') or []) if isinstance(a, str) and a.strip()])[:5]
    if len(A) >= 3 and len(p['fotos']) > 1:
        S.append(dict(v='puntos', foto=p['fotos'][1], ey='Lo más destacado', titulo=p['title'], puntos=A))
    for i, f in enumerate(p['fotos'][2 if len(S) > 2 else 1:6 if len(S) == 1 else 5]):
        S.append(dict(v='foto', foto=f))
    S.append(dict(v='datos', k=p.get('type') or 'Ficha', titulo=p['title'], lugar=lugar(p), datos=datos(p),
                  unidades=[dict(n=u['n'], p=usd(u['p'])) for u in disp(p)[:6]], nota=nota(p)))
    S.append(dict(v='cta'))
    return S[:10]

# ───────── Que nada se repita ─────────
# Cada vez que una propiedad sale en el feed queda anotada. Siempre sale la que lleva más tiempo sin salir,
# y las unidades de un mismo proyecto (con las mismas fotos) cuentan como una sola.
ELEGIDA = None  # propiedad de la pieza que se está armando

def clave(p): return p['fotos'][0]

def historial():
    H = json.load(open(os.path.join(RAIZ, 'redes', 'historial_base.json')))['ultima']
    try:
        r = urllib.request.Request(f'{PUBLICO}marcas/historial.txt?t={int(time.time())}', headers={'Cache-Control': 'no-cache'})
        for k, v in json.load(urllib.request.urlopen(r, timeout=20)).items(): H[k] = max(v, H.get(k, ''))
    except urllib.error.HTTPError as e:
        if e.code not in (400, 404): raise
    return H

def menos_reciente(L):
    H = historial(); return min(L, key=lambda p: (H.get(clave(p), ''), p['id']))

def anotar(p):
    try:
        H = historial(); H[clave(p)] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M')
        subir(json.dumps(H).encode(), 'marcas/historial.txt')
    except BaseException as e: print('No se guardó el historial:', str(e)[:200])

# ───────── Piezas ─────────
USADAS = {'carrusel_propiedad': 0, 'historia_propiedad': 0, 'carrusel_gancho': 3, 'post_tarde': 5, 'reel_propiedad': 9, 'historia_noche': 13}

def prop_de(pieza, L):
    global ELEGIDA
    ELEGIDA = _prop_de(pieza, L); return ELEGIDA

def _prop_de(pieza, L):
    fija = os.environ.get('PROPIEDAD', '').strip()  # para repetir una pieza de una propiedad concreta
    if fija and any(p['id'] == fija for p in L): return next(p for p in L if p['id'] == fija)
    if pieza != 'historia_noche': return menos_reciente(L)
    usadas = set()
    for otra, s in USADAS.items():
        if otra != pieza and s != USADAS[pieza] and s < USADAS[pieza]:
            usadas.add(elegir(L, s)['id'])
    return elegir(L, USADAS[pieza], usadas)

def pieza_historia_propiedad(L, G):
    p = prop_de('historia_propiedad', L)
    return 'historia', [portada(p)], None, dict(hoy=p['id'])

def razones(p):
    """Razones verdaderas para ver la propiedad, cada una con la parte clave aparte para resaltarla."""
    R = []
    c = cuota_txt(p)
    if c: R.append(('Cuota estimada de ', c + ' al mes', ''))
    for b in beneficios(p): R.append(('', b, ''))
    if amplio(p): R.append(('', amplio(p), ''))
    if p.get('estado') == 'Lista': R.append(('', 'Lista para entregar', ': se muda sin esperar la obra'))
    elif entrega(p): R.append(('Entrega prevista para ', entrega(p), ''))
    if urgencia(p): R.append(('', urgencia(p), ''))
    # Las amenidades no van una por foto: no sabemos qué muestra cada foto. Van juntas en su propia lámina.
    if p.get('neg'): R.append(('Precio ', 'negociable', ''))
    vis, out = set(), []
    for x in R:
        k = x[1].lower()
        if k in vis: continue
        vis.add(k)
        if not x[0] and not x[2]:  # resaltar solo la parte clave, como en los anuncios de las grandes inmobiliarias
            t = x[1]
            if ': ' in t: x = (t.split(': ', 1)[0] + ': ', t.split(': ', 1)[1], '')
            elif ' como ' in t: x = ('', t.split(' como ', 1)[0], ' como ' + t.split(' como ', 1)[1])
        out.append(x)
    return out[:5]

def titular(p):
    """Portada tipo pregunta, con el nombre resaltado. Rota la frase por día."""
    t, z = p['title'], p.get('sector') or p.get('city') or 'Santiago'
    F = [(('¿Qué tiene ', t, ' para'), 'que quiera vivir aquí?', f'Si aún no conoce {t}, le contamos por qué vale la pena verlo.', ('conoce', 'vale la pena')),
         (('¿Ya conoce ', t, '?'), f'Esto es lo que ofrece en {z}.', f'Le mostramos lo más destacado y cuánto pagaría al mes.', ('lo más destacado', 'al mes')),
         (('', t, ':'), 'razones para verlo hoy', f'Precio, cuota y detalles. Todo claro antes de su visita privada.', ('Todo claro',))]
    a, l2, sub, hl = F[hoy().toordinal() % len(F)]
    return dict(v='titular', pre=a[0], nombre=a[1], post=a[2], l2=l2, sub=sub, hl=list(hl), foto=p['fotos'][0])

def carrusel_relato(p):
    """Carrusel que cuenta una historia: pregunta con el nombre del proyecto, una razón por foto, plan de pago y contacto."""
    S = [titular(p)]
    F = p['fotos'][1:] or p['fotos']
    R = razones(p)
    for i, r in enumerate(R):
        S.append(dict(v='razon', foto=F[i % len(F)], n=i + 1, total=len(R), pre=r[0], hl=r[1], post=r[2]))
    A = amenidades(p)
    if len(A) >= 2: S.append(dict(v='puntos', foto=p['fotos'][0], ey='Amenidades', titulo=p['title'], puntos=A))
    for f in F[len(R):len(R) + 2]: S.append(dict(v='foto', foto=f))
    if plan_slide(p): S.append(plan_slide(p))
    S.append(dict(v='cta'))
    return S[:10]

def amenidades(p):
    return [a.strip() for a in (p.get('amen') or []) if isinstance(a, str) and a.strip()][:6]

def pieza_carrusel_gancho(L, G):
    p = prop_de('carrusel_gancho', L)
    return 'carrusel', carrusel_relato(p) if len(razones(p)) + (len(amenidades(p)) >= 2) >= 3 else carrusel_de(p), caption(p)

def cercania(p):
    """El lugar cercano más atractivo (aeropuerto, plaza, universidad…) con sus minutos en carro; solo datos ya calculados del sector."""
    C = [c for c in (p.get('cer') or []) if isinstance(c, dict) and c.get('min') and c.get('n')]
    if not C: return None
    pri = {'cc': 1, 'uni': 2, 'sup': 3, 'hos': 4, 'col': 5, 'aer': 6}
    A = [c for c in C if c.get('k') == 'aer' and c['min'] <= 12]
    pri = {'cc': 1, 'sup': 2, 'uni': 3, 'hos': 4, 'col': 5, 'aer': 6}
    Cer = [c for c in C if c['min'] <= 6]
    c = A[0] if A else (sorted(Cer, key=lambda c: (pri.get(c.get('k'), 9), c['min']))[0] if Cer else sorted(C, key=lambda c: c['min'])[0])
    m = int(c['min']); n = c['n']
    return ((f'A solo {m} minuto' if m <= 10 else f'A {m} minuto') + ('' if m == 1 else 's'), ('del ' + n[3:] if n.startswith('El ') else ('de la ' + n[3:] if n.startswith('La ') else ('del ' + n if n.split()[0] in ('Aeropuerto', 'Hospital', 'Centro', 'Supermercado', 'Mall', 'Politécnico', 'Colegio', 'Instituto') else 'de ' + n))))

def foco(p):
    """Portada directa tipo anuncio: «Penthouse en venta», cifra grande y la cercanía más fuerte."""
    cc = cercania(p)
    if not cc: return None
    t = 'Penthouse' if 'penthouse' in (p.get('title') or '').lower() else (p.get('type') or 'Propiedad')
    tt = {'Solar': 'Solar en venta', 'Terreno': 'Terreno en venta', 'Casa': 'Casa en venta', 'Penthouse': 'Penthouse en venta', 'Apartamento': 'Apartamento en venta', 'Villa': 'Villa en venta'}.get(t, t + ' en venta')
    a = float(p.get('m2') or 0)
    cifra = (f'{a:,.0f} m²' if a else precio(p).replace('Desde ', ''))
    if a and p.get('beds') and t in ('Apartamento', 'Penthouse', 'Casa', 'Villa'): cifra = f"{a:,.0f} m² · {p['beds']} hab."
    return dict(v='foco', foto=p['fotos'][0], titulo=tt, cifra=cifra, cerca1=cc[0], cerca2=cc[1], lugar=lugar(p))

def pieza_navidad(L, G):
    """Saludo de Navidad (una imagen en el muro y una historia)."""
    foto = next((p['fotos'][0] for p in L if p['id'] == 'gurabo-paradise'), L[0]['fotos'][0])
    d = dict(v='saludo', foto=foto, texto='Que esta Navidad llene su hogar de paz, unión y alegría. Gracias por confiar en nosotros; le deseamos lo mejor a usted y a su familia.', pie='Equipo de Soy Dueño')
    cap = ('¡Feliz Navidad!\n\nQue esta Navidad llene su hogar de paz, unión y alegría. Gracias por confiar en nosotros; '
           'le deseamos lo mejor a usted y a su familia.\n\nEquipo de Soy Dueño\n\n#FelizNavidad #SoyDueño #SantiagoRD')
    return 'imagen', [d], cap, dict(historia=[d], sello='navidad-2026', marca='marcas/navidad-2026.txt')

def pieza_colinas(L, G):
    """Publicación especial del local en Colinas Mall (láminas diseñadas; el mall en ilustración de referencia)."""
    import colinas as K
    return 'carrusel', K.carrusel(), K.CAPTION, dict(historia=K.historias(), sello='colinas-mall', marca='marcas/colinas-mall.txt')

def pieza_carrusel_propiedad(L, G):
    p = prop_de('carrusel_propiedad', L)
    S = carrusel_de(p); f = foco(p)
    if f and k_dia() % 2 == 0: S = [f] + S  # un día sí y otro no, abre con la portada directa
    return 'carrusel', S[:10], caption(p)

def crece():
    return json.load(open(os.path.join(AQUI, 'crece.json'), encoding='utf-8'))

def mezclado(D):
    """Alterna los temas (movilidad, aeropuerto, construcción…) para no repetir el mismo tema varios días seguidos."""
    T = list(dict.fromkeys(d['tema'] for d in D)); G = [[d for d in D if d['tema'] == t] for t in T]
    return [g[i] for i in range(max(map(len, G))) for g in G if i < len(g)]

def pieza_historia_dato(L, G):
    D = mezclado(crece()); d = D[k_dia() % len(D)]
    return 'historia', [dict(v='cifra', ey=f'Santiago crece · {d["tema"]}', cifra=d['cifra'], texto=d['texto'], pie=f'Fuente: {d["fuente"]}', foto=fotos_premium(catalogo(), 1, k_dia() + 1)[0])], None

def carrusel_crece():
    D = crece(); c = k_dia() // 2
    T = list(dict.fromkeys(d['tema'] for d in D))
    h = mezclado(D)[k_dia() % len(D)]  # la cifra de la historia de hoy no se repite en el carrusel
    X = []
    for i in range(len(T)):  # hasta 4 temas distintos
        if len(X) == 4: break
        g = [d for d in D if d['tema'] == T[(c + i) % len(T)]]
        x = g[c % len(g)]
        if x is h and len(g) > 1: x = g[(c + 1) % len(g)]
        if x is not h: X.append(x)
    F = fotos_premium(catalogo(), len(X) + 2, c)
    S = [dict(v='guia', ey='Santiago crece', titulo='Lo que está pasando en Santiago', oro='Santiago', texto='Obras, inversión y crecimiento en la ciudad.', sw='Deslice', oscuro=True, foto=F[0])]
    S += [dict(v='cifra', ey=f'Santiago crece · {d["tema"]}', cifra=d['cifra'], texto=d['texto'], pie='Fuente: ' + d['fuente'], foto=F[i + 1], nx=f'{i + 1:02d} / {len(X):02d}') for i, d in enumerate(X)]
    S.append(dict(v='cta', titulo='Invierta en la ciudad que crece.', texto='Apartamentos, casas y solares en venta en las zonas de mayor desarrollo de Santiago.', foto=F[-1]))
    cap = ('Santiago no se detiene.\n\n' + '\n'.join(f'• {d["cifra"]}: {d["texto"]}' for d in X) +
           '\n\nFuentes: ' + ', '.join(dict.fromkeys(d['fuente'] for d in X)) + '.'
           '\n\nVea las propiedades disponibles en Santiago y calcule su cuota en soydueno.com · enlace en la biografía.'
           f'\nEscríbanos por WhatsApp al {WA} para coordinar su visita.' + TAGS)
    return 'carrusel', S, cap

def valor(p):
    if p.get('prd'): return None
    U = disp(p)
    if U: return min(float(u['p']) for u in U)
    if p.get('pso'): return None
    return float(p['price']) if p.get('price') else None

def fotos_premium(L, n, sem=0):
    """Fotos de portada de propiedades verticales (torres y fachadas), rotando por día, para los fondos premium."""
    P = [p['fotos'][0] for p in L if p.get('fotos') and p.get('type') in ('Apartamento', 'Penthouse', 'Casa')] or [p['fotos'][0] for p in L if p.get('fotos')]
    P = list(dict.fromkeys(P))
    return [P[(sem * 3 + i) % len(P)] for i in range(n)] if P else [None] * n

def carrusel_zonas(L):
    Z = {}
    for p in L:
        if not p.get('sector'): continue
        Z.setdefault((p['sector'], p.get('city') or ''), []).append(p)
    zonas = sorted(Z.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    if len(zonas) < 2: return None
    n = len(zonas); a = (k_dia() // 2 * 5) % n
    sel = [zonas[(a + i) % n] for i in range(min(5, n))]
    F = fotos_premium(L, 2, k_dia())
    S = [dict(v='guia', ey='Zonas en desarrollo', titulo='Dónde comprar hoy', oro='hoy', texto='Zonas de alta demanda y en crecimiento, con lo que hay disponible y desde cuánto.', sw='Deslice', oscuro=True, foto=F[0])]
    lineas = []
    for (sec, ciu), P in sel:
        vals = [(valor(p), p) for p in P if valor(p)]
        foto = (min(vals, key=lambda x: x[0])[1] if vals else P[0])['fotos'][0]
        cats = set(c for p in P for c in (p.get('cats') or []))
        ey = 'Zona exclusiva' if any(p.get('exc') for p in P) else 'Zona en crecimiento' if 'crecimiento' in cats else 'Cerca de la playa' if 'playa' in cats else 'Zona'
        nu = sum(max(1, len(disp(p))) for p in P)
        if vals: desde = usd(min(v for v, _ in vals))
        else:
            m2 = [round(float(p['price']) / float(p['m2'])) for p in P if p.get('pso') and p.get('price') and float(p.get('m2') or 0) > 0]
            if not m2: continue
            desde = f'{usd(min(m2))} el m²'
        S.append(dict(v='zona', lux=True, foto=foto, ey=ey, titulo=sec, lugar=ciu, n=str(nu), nt='Disponible' if nu == 1 else 'Disponibles', desde=desde))
        lineas.append(f'• {sec}, {ciu}: {nu} disponible{"" if nu == 1 else "s"}, desde {desde}. {ey}.')
    Z = [x for x in S if x['v'] == 'zona']
    for i, x in enumerate(Z): x['nx'] = f'{i + 1:02d} / {len(Z):02d}'
    S.append(dict(v='cta', titulo='¿Cuál es su zona?', texto='Le mostramos las opciones disponibles en la zona que prefiera.', foto=F[1]))
    cap = ('Zonas en desarrollo: dónde comprar hoy y desde cuánto.\n\n' + '\n'.join(lineas) +
           '\n\nCada zona, con sus unidades, precios y su cuota calculada, en soydueno.com · enlace en la biografía.'
           f'\nEscríbanos por WhatsApp al {WA} para coordinar su visita.' + TAGS)
    return 'carrusel', S, cap

def pieza_post_tarde(L, G):
    d = hoy().weekday()
    if d in (0, 2, 4): return carrusel_crece()
    if d in (1, 3):
        r = carrusel_zonas(L)
        if r: return r
    p = prop_de('post_tarde', L)
    return 'carrusel', carrusel_de(p), caption(p)

NUEVAS_DESDE = '2026-12-23T14:00'  # UTC: las anteriores ya tuvieron su publicación; desde aquí, cada propiedad nueva sale en grande

def pieza_nueva(L, G):
    """Bienvenida a cada propiedad nueva: un carrusel con el sello «Nueva propiedad» y dos historias (portada y plan
    de pagos). Sin reel: con las mismas fotos se veía la misma publicación dos veces. Una propiedad por vez, en cuanto se publica en la página."""
    global ELEGIDA
    fija = os.environ.get('PROPIEDAD', '').strip()
    for p in sorted(L, key=lambda x: x.get('at') or ''):
        if fija and p['id'] != fija: continue
        if not fija and (p.get('at') or '')[:16] < NUEVAS_DESDE: continue
        # Espera una hora desde el último cambio, para que la propiedad quede completa (fotos, video, precio) antes de salir
        if not fija and (p.get('at') or '')[:16].replace(' ', 'T') > (datetime.datetime.utcnow() - datetime.timedelta(minutes=60)).strftime('%Y-%m-%dT%H:%M'): continue
        marca = f'marcas/nueva-{p["id"][:60]}.txt'
        # Una propiedad sale como «nueva» una sola vez: ni forzando se repite (solo con FORZAR=2, a propósito)
        if os.environ.get('FORZAR') != '2' and ya_publicada(marca): continue
        S = carrusel_de(p); S[0] = dict(S[0], nueva=True)
        cap = 'Nueva propiedad en Soy Dueño.\n\n' + caption(p)
        H = [dict(portada(p), nueva=True)] + ([plan_slide(p)] if plan_slide(p) else [])
        ELEGIDA = p
        return 'carrusel', S, cap, dict(marca=marca, historia=H, sello=f'nueva-{p["id"][:60]}')
    return None

def pieza_reel_propiedad(L, G):
    global ELEGIDA
    p = prop_de('reel_propiedad', L); ELEGIDA = p
    if cuota(p): return 'anuncio', p, caption(p)  # anuncio animado de 8 s (títulos que entran, sello que gira y la inicial que cuenta)
    S = [portada(p)] + [dict(v='foto', foto=f) for f in p['fotos'][1:5]]
    if plan_slide(p): S.append(plan_slide(p))
    return 'reel', S + [dict(v='cta')], caption(p)

def pieza_historia_noche(L, G):
    p = prop_de('historia_noche', L)
    if disp(p):
        return 'historia', [dict(v='datos', k='Disponibles hoy', titulo=p['title'], lugar=lugar(p), datos=[],
                                 unidades=[dict(n=u['n'], p=usd(u['p'])) for u in disp(p)[:6]], nota=nota(p), foto=p['fotos'][0])], None
    return 'historia', [portada(p)], None


# ───────── Feria Soy Dueño · Edición Enero 2027 (para la diáspora) ─────────
FERIA = dict(edicion='Feria Soy Dueño · Edición Enero 2027', beneficio='Abogado incluido', fechas='10 al 31 de enero',
             marca='marcas/feria-enero-2027.txt', sello='feria-enero-2027')
FERIA_TAGS = ('\n\n#dominicanosenelexterior #dominicanosennuevayork #dominicanosenusa #dominicanosenespaña #dominicanosenpuertorico '
              '#bienesraicesrd #republicadominicana #santiagord #comprarcasaenrd #soydueno')

def feria_props(L, n=3):
    """Las propiedades con cuota y mejores fotos para la feria: destacadas primero, distintas entre sí."""
    C = [p for p in L if cuota(p) and len(p.get('fotos') or []) >= 3]
    C.sort(key=lambda p: (-(1 if p.get('exc') else 0), -len(p.get('fotos') or []), base(p)))
    return C[:n]

def feria_slides(P, historia=False):
    f0 = P[0]['fotos'][0] if P else None
    portada_f = dict(v='feria', foto=f0, edicion=FERIA['edicion'], pregunta='¿Vive en el exterior?',
                     titulo='Compre su propiedad en República Dominicana desde donde usted esté.',
                     beneficio=FERIA['beneficio'], fechas=FERIA['fechas'], cierre='Agende su cita en un minuto: soydueno.com/feria')
    ben = dict(v='feria_ben', ey='Beneficio de la feria', titulo='Abogado incluido.',
               texto='Los honorarios del abogado de su compra los cubre Soy Dueño. Revisa el título, prepara el contrato y le acompaña hasta el cierre.',
               puntos=['Elija por fotos, videos y precio real', 'Su ejecutivo de préstamo trabaja su caso', 'Puede firmar con poder notarial', 'Le acompañamos hasta la entrega de llaves'],
               pie='Para compras de propiedades de Soy Dueño separadas del 10 al 31 de enero de 2027.')
    S = [portada_f, ben] + [portada(p) for p in P]
    S.append(dict(v='cta', titulo='Agende su cita en un minuto.', texto='soydueno.com/feria · Calcule su cuota, vea lo que cabe en ella y le escribimos por WhatsApp.'))
    return S

def feria_caption(P):
    L = '\n'.join(f'• {p["title"]}, {lugar(p)}: {precio(p)} · cuota estimada {cuota_txt(p)} al mes' for p in P)
    return ('¿Vive en Estados Unidos, España o Puerto Rico y quiere su propiedad en República Dominicana?\n\n'
            f'{FERIA["edicion"]}: del 10 al 31 de enero de 2027.\n\n'
            'Beneficio de la feria: abogado incluido. Los honorarios del abogado de su compra los cubre Soy Dueño.\n\n'
            'Cómo funciona:\n• Defina su cuota y vea lo que cabe en ella, con precio real.\n• Le asignamos su ejecutivo de préstamo y su abogado.\n'
            '• Puede firmar con poder notarial; le acompañamos hasta la entrega de llaves.\n\n'
            f'Algunas opciones de esta edición:\n{L}\n'
            f'Cuotas estimadas a {ANOS} años con la inicial de cada proyecto (mínimo 20 %) y la tasa promedio de la Superintendencia de Bancos ({TASA_MES}). No es una oferta de crédito.\n\n'
            'Agende su cita en un minuto: soydueno.com/feria (enlace en la biografía)\n'
            f'WhatsApp {WA}\n\n'
            'Beneficio para compras de propiedades de Soy Dueño separadas del 10 al 31 de enero de 2027.' + FERIA_TAGS)

def pieza_feria(L, G):
    """Lanzamiento de la feria: carrusel, reel y dos historias, una sola vez (FORZAR=1 para repetir)."""
    if os.environ.get('FORZAR') != '1' and os.environ.get('SOLO_ARMAR') != '1' and ya_publicada(FERIA['marca']): return None
    P = feria_props(L)
    if not P: return None
    S = feria_slides(P)
    R = [dict(S[0])] + [S[1]] + [portada(p) for p in P] + [S[-1]]
    H = [dict(S[0]), S[1]]
    return 'carrusel', S, feria_caption(P), dict(marca=FERIA['marca'], historia=H, reel=R, sello=FERIA['sello'])

PIEZAS = {k[6:]: v for k, v in globals().items() if k.startswith('pieza_')}

# ───────── Armar ─────────
def mejorar_fotos(S):
    """Pasa cada foto de la propiedad por el ajuste de luz, color y nitidez (redes/mejorar.py).
    No cambia lo que muestra la foto. Si algo falla, se usa la foto original."""
    try: import mejorar
    except Exception as e: print('Sin ajuste de fotos:', e); return S
    T = []
    for i, d in enumerate(S):
        d = dict(d)
        if d.get('foto') and str(d['foto']).startswith('http') and not mejorar.ya_ajustada(d['foto']):
            try:
                o = os.path.join(SAL, f'o{i}.jpg'); m = os.path.join(SAL, f'm{i}.jpg')
                open(o, 'wb').write(urllib.request.urlopen(urllib.request.Request(d['foto'], headers={'User-Agent': 'Mozilla/5.0 (SoyDueno redes)'}), timeout=60).read())
                d['foto'] = 'file://' + mejorar.archivo(o, m)
            except Exception as e: print('Foto sin ajuste:', str(e)[:120])
        T.append(d)
    return T

def fotos(S, historia, firma=False, banda=None):
    from playwright.sync_api import sync_playwright
    os.makedirs(SAL, exist_ok=True); rutas = []
    FS = [x['foto'] for x in S if x.get('foto')]
    S = [dict(x, foto=FS[-1]) if x.get('v') == 'cta' and not x.get('foto') and FS else x for x in S]  # cierre premium con foto
    S = [dict(x, foto=FS[min(1, len(FS) - 1)]) if x.get('v') in ('plan', 'datos') and not x.get('foto') and FS else x for x in S]  # plan y ficha sobre foto velada
    S = mejorar_fotos(S)
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1920 if historia else 1350})
        pg.add_init_script(f'window.DATOS = {json.dumps({"diapositivas": S, "historia": historia, "firma": firma, "banda": (banda or [None])[0], "banda2": (banda or [None, None])[1], "bandaLogo": (banda or [None, None, None])[2] if len(banda or []) > 2 else None})};')
        pg.goto('file://' + os.path.join(PL, 'pieza.html')); pg.wait_for_load_state('networkidle')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(600)
        malas = pg.evaluate('[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)')
        if malas: sys.exit('No cargaron estas imágenes: ' + ', '.join(malas))
        for i, el in enumerate(pg.query_selector_all('.d > .s')):
            r = os.path.join(SAL, f'p{i}.jpg'); el.screenshot(path=r, type='jpeg', quality=92); rutas.append(r)
        b.close()
    return rutas

def video(rutas):
    """Reel: cada imagen con un acercamiento lento, cambio suave entre ellas y la última fija."""
    dur, xf = 3.2, 0.5
    ent, filtros = [], []
    for i, r in enumerate(rutas):
        ent += ['-loop', '1', '-t', str(dur + xf), '-i', r]
        z = '0' if i == len(rutas) - 1 else '0.05'
        filtros.append(f'[{i}:v]scale=w=\'1080*(1+{z}*t/{dur + xf})\':h=-2:eval=frame,crop=1080:1920,setsar=1,fps=30,format=yuv420p[v{i}]')
    prev, off = 'v0', dur
    for i in range(1, len(rutas)):
        filtros.append(f'[{prev}][v{i}]xfade=transition=fade:duration={xf}:offset={off:.2f}[x{i}]'); prev = f'x{i}'; off += dur
    total = dur * len(rutas) + xf
    salida = os.path.join(SAL, 'reel.mp4')
    filtros.append(f'[{len(rutas)}:a]atrim=0:{total:.2f},afade=t=out:st={max(0, total - 1.5):.2f}:d=1.5[au]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ent, '-stream_loop', '-1', '-i', musica('elegante'),
                    '-filter_complex', ';'.join(filtros), '-map', f'[{prev}]', '-map', '[au]', '-t', f'{total:.2f}',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', salida], check=True)
    return salida

# ───────── Instagram ─────────
UID, TOK = os.environ.get('IG_USER_ID'), os.environ.get('IG_ACCESS_TOKEN')
GRAPH = 'https://graph.instagram.com/v21.0' if (TOK or '').startswith('IG') else 'https://graph.facebook.com/v21.0'

def _cuenta_de_pagina():
    """Encuentra la cuenta de Instagram vinculada sin IG_USER_ID: con token de la página, o con token de usuario
    (busca entre sus páginas la que tiene Instagram, prefiriendo «Soy Dueño»). Imprime un diagnóstico sin datos secretos."""
    q = urllib.parse.quote(TOK or '')
    def get(u):
        try: return json.load(urllib.request.urlopen(u, timeout=30))
        except urllib.error.HTTPError as e:
            try: return {'error': json.loads(e.read().decode()).get('error', {})}
            except Exception: return {'error': {'code': e.code}}
        except Exception as e: return {'error': {'message': str(e)[:120]}}
    r = get(f'{GRAPH}/me?fields=id,name&access_token={q}')
    if 'error' in r: print('Instagram: el token no sirve:', (r['error'] or {}).get('message', r['error'])); return None
    p = get(f'{GRAPH}/me?fields=instagram_business_account&access_token={q}')  # solo existe si el token es de una página
    if (p.get('instagram_business_account') or {}).get('id'):
        print('Instagram: token de la página', r.get('name'))
        # Solo la página de Soy Dueño: nunca publicar en el Instagram de otro negocio.
        if 'soy due' not in (r.get('name') or '').lower():
            print('Instagram: esa clave es de otra página, no de Soy Dueño. No se publica nada.'); return None
        return p['instagram_business_account']['id']
    a = get(f'{GRAPH}/me/accounts?fields=name,instagram_business_account&limit=50&access_token={q}')
    L = [x for x in a.get('data', []) if (x.get('instagram_business_account') or {}).get('id')]
    print('Instagram: token de', r.get('name'), '· páginas con Instagram:', [x.get('name') for x in L] or 'ninguna',
          '· páginas vistas:', [x.get('name') for x in a.get('data', [])])
    # Solo la página de Soy Dueño: nunca publicar en el Instagram de otro negocio.
    L = [x for x in L if 'soy due' in (x.get('name') or '').lower()]
    return L[0]['instagram_business_account']['id'] if L else None

if TOK and not UID and not TOK.startswith('IG'):
    UID = _cuenta_de_pagina()

def subir(contenido, nombre):
    u = os.environ['ACTIONS_ID_TOKEN_REQUEST_URL'] + '&audience=soydueno-redes'
    t = pedir(u, headers={'Authorization': 'Bearer ' + os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']})['value']
    return pedir(f'{SUBIR}?nombre={nombre}', data=contenido, headers={'Authorization': 'Bearer ' + t, 'Content-Type': 'application/octet-stream'}, metodo='POST')['url']

def ya_publicada(marca):
    try:
        urllib.request.urlopen(urllib.request.Request(PUBLICO + marca, method='HEAD'), timeout=20); return True
    except urllib.error.HTTPError:
        return False

def contenedor(**campos):
    campos['access_token'] = TOK
    return pedir(f'{GRAPH}/{UID}/media', data=urllib.parse.urlencode(campos).encode(), metodo='POST')['id']

def esperar(cid):
    for _ in range(40):
        st = pedir(f'{GRAPH}/{cid}?fields=status_code&access_token={urllib.parse.quote(TOK)}').get('status_code')
        if st == 'FINISHED': return
        if st in ('ERROR', 'EXPIRED'): sys.exit(f'Instagram no aceptó el contenido ({st}).')
        time.sleep(10)
    sys.exit('Instagram tardó demasiado procesando.')

def publicar(cid):
    """Publica el contenedor. Si Instagram todavía lo está procesando, espera y vuelve a intentar."""
    try: esperar(cid)
    except SystemExit: raise
    except Exception: pass
    for i in range(8):
        try:
            return pedir(f'{GRAPH}/{UID}/media_publish', data=urllib.parse.urlencode({'creation_id': cid, 'access_token': TOK}).encode(), metodo='POST').get('id')
        except BaseException as e:
            if i < 7 and ('not ready' in str(e) or '9007' in str(e) or '2207027' in str(e)):
                print('Instagram aún procesa; se reintenta en 15 s.', flush=True); time.sleep(15); continue
            raise

def publicar_pieza(tipo, rutas, archivo, cap, sello, portada_ms='1500'):
    if tipo == 'reel':
        url = subir(open(archivo, 'rb').read(), f'ig/{sello}.mp4')
        cid = contenedor(media_type='REELS', video_url=url, caption=cap, share_to_feed='true', thumb_offset=portada_ms); esperar(cid)
    elif tipo == 'imagen':
        url = subir(open(rutas[0], 'rb').read(), f'ig/{sello}.jpg')
        cid = contenedor(image_url=url, caption=cap); esperar(cid)
    elif tipo == 'historia':
        url = subir(open(rutas[0], 'rb').read(), f'ig/{sello}.jpg')
        cid = contenedor(media_type='STORIES', image_url=url); esperar(cid)
    else:
        hijos = []
        for i, a in enumerate(rutas[:10]):
            url = subir(open(a, 'rb').read(), f'ig/{sello}-{i}.jpg')
            hijos.append(contenedor(image_url=url, is_carousel_item='true'))
        for h in hijos: esperar(h)
        cid = contenedor(media_type='CAROUSEL', children=','.join(hijos), caption=cap); esperar(cid)
    print('Publicado:', publicar(cid))

# Horario (hora de Santo Domingo). GitHub a veces atrasa o salta las ejecuciones programadas,
# así que se corre cada 30 minutos y se publica la pieza que toca y todavía no salió hoy.
DIAS_PRESENTADORA = (0, 2, 4)  # lunes, miércoles y viernes: reel con presentadora (flujo «Reel diario»)
HORARIO = [((8, 40), 'historia_propiedad'), ((10, 15), 'carrusel_propiedad'), ((12, 30), 'carrusel_gancho'), ((13, 20), 'historia_dato'),
           ((16, 10), 'post_tarde'), ((20, 15), 'reel_propiedad'), ((21, 0), 'historia_noche')]

def toca_ahora():
    ahora = datetime.datetime.now(RD); m = ahora.hour * 60 + ahora.minute; f = hoy().isoformat()
    for (h, mi), p in reversed(HORARIO):
        t = h * 60 + mi
        if p == 'reel_propiedad':
            if ya_publicada(f'marcas/{f}-reel-presentadora.txt'): continue  # ya salió el reel con presentadora
            if ahora.weekday() not in DIAS_PRESENTADORA: t = 18 * 60  # sin presentadora, el reel de fotos sale a las 6:00 p. m.
        if t <= m <= t + 180 and not ya_publicada(f'marcas/{f}-{p.replace("_", "-")}.txt'):
            return p
    return None

def main():
    pieza = sys.argv[1]
    h = datetime.datetime.now(RD).hour
    if not (8 <= h <= 22) and os.environ.get('FORZAR') != '1' and os.environ.get('SOLO_ARMAR') != '1':
        print('Fuera de horario (8:00 a. m. a 10:59 p. m.): no se publica de madrugada.'); return
    if pieza == 'auto':
        # Propiedad nueva en la página: sale en grande en cuanto se publica, antes que la pieza del horario.
        try: hay_nueva = pieza_nueva(catalogo(), None) is not None
        except Exception as e: print('No se pudo revisar si hay propiedad nueva:', str(e)[:200]); hay_nueva = False
        pieza = 'nueva' if hay_nueva else toca_ahora()
        if not pieza: print('Ahora no toca ninguna pieza o ya salió.'); return
        print('Toca:', pieza)
    if pieza == 'marcar':  # solo deja la marca de una pieza como ya publicada hoy (para no repetirla)
        q = os.environ.get('PROPIEDAD', '').strip().replace('_', '-')
        if not re.fullmatch(r'[a-z-]+', q): sys.exit('Falta la pieza a marcar')
        subir(b'ok', f'marcas/{hoy().isoformat()}-{q}.txt'); print('Marcada como publicada hoy:', q); return
    if pieza not in PIEZAS: sys.exit(f'Pieza desconocida: {pieza}. Opciones: {", ".join(PIEZAS)}')
    f = hoy().isoformat(); marca = f'marcas/{f}-{pieza.replace("_", "-")}.txt'
    armar = os.environ.get('SOLO_ARMAR') == '1'
    if not armar and (not UID or not TOK):
        print('Instagram aún no está conectado (falta el secreto IG_ACCESS_TOKEN, o la página no tiene Instagram vinculado). No se publicó nada.'); return
    if pieza != 'nueva' and not armar and os.environ.get('FORZAR') != '1' and ya_publicada(marca):
        print(f'{pieza} ya se publicó hoy.'); return
    L = catalogo()
    if not L: sys.exit('No hay propiedades publicadas con fotos.')
    res = PIEZAS[pieza](L, None)
    if res is None:
        print('No hay nada nuevo que publicar.'); return
    tipo, S, cap = res[:3]; extra = res[3] if len(res) > 3 else {}
    marca = extra.get('marca', marca); sello = extra.get('sello', f'{f}-{pieza.replace("_", "-")}')
    print(json.dumps({'pieza': pieza, 'tipo': tipo, 'diapositivas': 1 if tipo == 'anuncio' else len(S)}, ensure_ascii=False))
    if cap: print(cap)
    import narrar
    if tipo == 'anuncio':
        rutas, archivo = [], anuncio(S)
        archivo = narrar.con_voz(archivo, S, base(S), bool(disp(S)))  # voz digital (Aoede) sobre la música
    else:
        rutas = fotos(S, historia=tipo in ('historia', 'reel'))
        archivo = video(rutas) if tipo == 'reel' else None
        if archivo and ELEGIDA and pieza != 'nueva': archivo = narrar.con_voz(archivo, ELEGIDA, base(ELEGIDA), bool(disp(ELEGIDA)))
    if cap: open(os.path.join(SAL, 'texto.txt'), 'w').write(cap)
    if armar:
        for i, h in enumerate(extra.get('historia') or []): fotos_en(f'historia{i}', [h], True)
        if extra.get('reel'): R = fotos_en('reel', extra['reel'], True); video_en('reel', R)
        print('Armado sin publicar.'); return
    if tipo == 'anuncio': publicar_pieza('reel', rutas, archivo, cap, sello, portada_ms='4000')
    else: publicar_pieza(tipo, rutas, archivo, cap, sello)
    subir(b'ok', marca)  # la marca va enseguida: si algo de lo que sigue falla, la pieza no se repite
    if ELEGIDA and tipo in ('carrusel', 'reel', 'anuncio'): anotar(ELEGIDA)
    if extra.get('hoy'):  # la propiedad del día: soydueno.com/hoy lleva a ella (para el sticker de enlace de las historias)
        try: subir(extra['hoy'].encode(), f'marcas/hoy-{f}.txt')
        except BaseException as e: print('No se guardó la propiedad del día:', str(e)[:200])
    # Lo que sigue no debe repetir el carrusel si falla: cada parte se intenta una vez y la marca se pone igual.
    if extra.get('reel'):
        try:
            R = fotos_en('reel', extra['reel'], True)
            publicar_pieza('reel', R, video_en('reel', R), cap, sello + '-r')
        except Exception as e: print('El reel no salió:', str(e)[:300])
    for i, h in enumerate(extra.get('historia') or []):
        try: publicar_pieza('historia', fotos_en(f'historia{i}', [h], True), None, None, sello + ('-h' if i == 0 else f'-h{i}'))
        except Exception as e: print('La historia no salió:', str(e)[:300])

def datos_anuncio(p):
    """Textos y cifras del anuncio animado. Solo datos reales de la propiedad."""
    v = base(p); i = ini_pct(p); ini = v * i / 100
    mes = hoy().month
    if mes == 12: L = ('Este diciembre,', 'regálese', 'las llaves de su', 'nuevo hogar')
    elif mes in (1, 2): L = ('Este año,', 'estrene', 'el hogar que', 'merece')
    else: L = ('Con una inicial', 'desde ' + mon(p, ini), 'puede tener su', 'nuevo hogar')
    s = 'Lista para entregar' if p.get('estado') == 'Lista' else ('Últimas unidades' if urgencia(p) else ('Nueva' if (p.get('at') or '') >= NUEVAS_DESDE else ''))
    B = [x for x in beneficios(p) if len(x) <= 46][:1]
    P = B + ([amplio(p).replace('Amplios espacios: ', '')] if amplio(p) else []) + [a for a in (p.get('amen') or []) if isinstance(a, str) and len(a) <= 34]
    P = P[:4]
    return dict(foto=p['fotos'][0], l1=L[0], l2=L[1], l3=L[2], l4=L[3], sello=s, k=f'Inicial desde · {i:g} %', valor=round(ini),
                pre='RD$' if p.get('prd') else 'US$', cifra=mon(p, ini), puntos=P, lugar=f'{p["title"]} · {lugar(p)}',
                nota=f'Cuota estimada {cuota_txt(p)} al mes, referencial. No es una oferta de crédito.' if cuota_txt(p) else '')

def musica(estilo):
    """Música de fondo: rota por el banco de pistas (Google Lyria, redes/musica/banco) para no repetir siempre la misma.
    Cambia cada día y según la pieza; si el banco no está, usa las pistas originales compuestas por código."""
    import glob, zlib
    B = sorted(glob.glob(os.path.join(AQUI, 'musica', 'banco', '*.m4a')))
    if B: return B[(k_dia() * 7 + zlib.crc32(f'{estilo}-{sys.argv[1] if len(sys.argv) > 1 else ""}'.encode())) % len(B)]
    return os.path.join(AQUI, 'musica', estilo + '.m4a')

def anuncio(p, seg=8, fps=24, extra=None):
    """Video corto con efectos (acercamiento, títulos que entran, sello que gira y la inicial que cuenta), 1080×1350."""
    from playwright.sync_api import sync_playwright
    d = os.path.join(SAL, 'anuncio'); os.makedirs(d, exist_ok=True)
    D = {**datos_anuncio(p), **(extra or {})}; D['foto'] = mejorar_fotos([dict(v='foto', foto=D['foto'])])[0]['foto']
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': D.get('alto', 1350)})
        pg.add_init_script(f'window.DATOS = {json.dumps(D)};')
        pg.goto('file://' + os.path.join(PL, 'anuncio.html')); pg.wait_for_load_state('networkidle')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(500)
        for k in range(seg * fps):
            pg.evaluate(f'pon({k / fps})'); pg.screenshot(path=os.path.join(d, f'c{k:04d}.jpg'), type='jpeg', quality=88)
        b.close()
    salida = os.path.join(SAL, 'anuncio.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(d, 'c%04d.jpg'), '-i', musica('moderno'),
                    '-af', f'atrim=0:{seg},afade=t=out:st={seg - 1.2}:d=1.2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', salida], check=True)
    return salida

def fotos_en(sub, S, historia):
    """Arma imágenes en una carpeta aparte sin pisar las de la pieza principal."""
    global SAL
    base = SAL; SAL = os.path.join(base, sub)
    try: return fotos(S, historia=historia)
    finally: SAL = base

def video_en(sub, rutas):
    global SAL
    base = SAL; SAL = os.path.join(base, sub)
    try: return video(rutas)
    finally: SAL = base

def fotos_hist(S):
    """Arma una historia aparte sin pisar las imágenes de la pieza principal."""
    global SAL
    base = SAL; SAL = os.path.join(base, 'historia')
    try: return fotos(S, historia=True)
    finally: SAL = base

if __name__ == '__main__':
    main()
