"""Instagram de Soy Dueño: arma y publica cada pieza del día con las propiedades reales de soydueno.com.

Uso: python redes/campana.py <pieza>
  historia_propiedad   8:40 AM  Historia: la propiedad del día
  carrusel_propiedad  10:15 AM  Carrusel: la propiedad del día (portada, fotos, ficha y contacto)
  historia_dato        1:20 PM  Historia: «¿Sabía que…?» con un dato de las guías del comprador
  post_tarde           4:10 PM  Lunes, miércoles y viernes: carrusel de una guía. Los demás días: otra propiedad
  reel_propiedad       7:05 PM  Reel con las fotos de otra propiedad
  historia_noche       9:00 PM  Historia: otra propiedad (o las unidades disponibles de un proyecto)
Cada pieza sale una sola vez al día (FORZAR=1 para repetir). SOLO_ARMAR=1 arma sin publicar.
Las propiedades rotan cada día; una misma propiedad no se repite en dos piezas del mismo día.
"""
import datetime, json, os, subprocess, sys, time, urllib.parse, urllib.request, zoneinfo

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
TAGS = ('\n\n#bienesraices #inmobiliaria #republicadominicana #santiagord #santiagodeloscaballeros '
        '#apartamentosenventa #casasenventa #invertirenrd #dominicanosenelexterior #soydueno')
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
    campos = 'id,title,type,price,beds,baths,park,m2,city,sector,fotos,estado,entrega,unidades,status,rev,pso'
    L = pedir(f'{SB}/rest/v1/catalogo?select={campos}&order=id', headers={'apikey': CLAVE, 'Authorization': 'Bearer ' + CLAVE})
    L = [p for p in L if p.get('fotos') and p.get('status') != 'Vendida']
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

def precio(p):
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
    if es_solar(p) and not p.get('pso') and p.get('price') and float(p.get('m2') or 0) > 0 and not disp(p):
        return f'{usd(float(p["price"]) / float(p["m2"]))} el m²'
    return ''

def entrega(p):
    v = p.get('entrega') or ''
    if len(v) >= 7 and v[4] == '-':
        return f'{MESES[int(v[5:7]) - 1]} de {v[:4]}'
    return ''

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
    if m: x.append((f'{m:,.0f}', 'm²' + (' desde' if disp(p) and not es_solar(p) else (' en total' if p.get('pso') else ''))))
    return x[:3]

def portada(p):
    c, cc = chip(p)
    pre, pr = '', precio(p)
    if pr.startswith('Desde '): pre, pr = 'Desde', pr[6:]
    elif p.get('pso'): pre = 'Venta por solares'
    elif m2txt(p): pre = m2txt(p)
    return dict(v='portada', foto=p['fotos'][0], titulo=p['title'], lugar=lugar(p), precio=pr, pre=pre, specs=specs(p),
                ey=f'En venta · {p.get("type") or "Propiedad"}', chip=c if cc else '', chipc=cc)

def caption(p):
    t = f'{p["title"]}, en {lugar(p)}.\n\n{precio(p)}'
    if det(p): t += f'. {det(p)}'
    t += '.'
    if p.get('estado') in OBRA:
        en = entrega(p)
        t += f'\n\n{p["estado"]}: la obra aún no está terminada' + (f'; entrega prevista para {en}.' if en else '.')
    U = disp(p)
    if U: t += f'\n\n{len(U)} unidad{"" if len(U) == 1 else "es"} disponible{"" if len(U) == 1 else "s"} en este momento.'
    t += (f'\n\nVea todas las fotos y calcule su cuota en soydueno.com (enlace en la biografía).'
          f'\nEscríbanos por WhatsApp al {WA} para coordinar su visita.')
    return t + TAGS

def carrusel_de(p):
    S = [portada(p)]
    for i, f in enumerate(p['fotos'][1:6]):
        S.append(dict(v='foto', foto=f))
    S.append(dict(v='datos', k=p.get('type') or 'Ficha', titulo=p['title'], lugar=lugar(p), datos=datos(p),
                  unidades=[dict(n=u['n'], p=usd(u['p'])) for u in disp(p)[:6]], nota=nota(p)))
    S.append(dict(v='cta'))
    return S[:10]

# ───────── Piezas ─────────
USADAS = {'carrusel_propiedad': 0, 'historia_propiedad': 0, 'post_tarde': 5, 'reel_propiedad': 9, 'historia_noche': 13}

def prop_de(pieza, L):
    usadas = set()
    for otra, s in USADAS.items():
        if otra != pieza and s != USADAS[pieza] and s < USADAS[pieza]:
            usadas.add(elegir(L, s)['id'])
    return elegir(L, USADAS[pieza], usadas)

def pieza_historia_propiedad(L, G):
    p = prop_de('historia_propiedad', L)
    return 'historia', [portada(p)], None

def pieza_carrusel_propiedad(L, G):
    p = prop_de('carrusel_propiedad', L)
    return 'carrusel', carrusel_de(p), caption(p)

def santiago():
    return json.load(open(os.path.join(AQUI, 'santiago.json'), encoding='utf-8'))

def pieza_historia_dato(L, G):
    D = santiago(); d = D[k_dia() % len(D)]
    return 'historia', [dict(v='dato', ey='Santiago en datos', texto=d['texto'], pie=f'Fuente: {d["fuente"]}')], None

INTRO = {'Historia': 'Cinco siglos de historia en la Ciudad Corazón.', 'El Monumento': 'El símbolo de la ciudad tiene su propia historia.',
         'Cultura': 'Tradiciones y espacios que hacen única a Santiago.', 'La ciudad hoy': 'Una ciudad que sigue creciendo.',
         'Orgullo santiaguero': 'Lo que hace sentir orgulloso a todo santiaguero.'}

def pieza_post_tarde(L, G):
    if hoy().weekday() in (0, 2, 4):
        D = santiago(); temas = list(dict.fromkeys(d['tema'] for d in D))
        t = temas[(k_dia() // 2) % len(temas)]; X = [d for d in D if d['tema'] == t][:4]
        S = [dict(v='guia', ey='Santiago en datos', titulo=t, texto=INTRO.get(t, ''), sw='Deslice', oscuro=True)]
        S += [dict(v='clave', n=i + 1, tema=f'Santiago · {t}', texto=d['texto'], pie='Fuente: ' + d['fuente']) for i, d in enumerate(X)]
        S.append(dict(v='cta', titulo='Viva en Santiago.', texto='Apartamentos, casas y solares en venta en las mejores zonas de la ciudad.'))
        fuentes = ', '.join(dict.fromkeys(d['fuente'] for d in X))
        cap = (f'Santiago en datos: {t.lower()}.\n\n' + '\n'.join(f'• {d["texto"]}' for d in X) +
               f'\n\nFuentes: {fuentes}.\n\nConozca las propiedades en venta en Santiago en soydueno.com (enlace en la biografía).'
               f'\nEscríbanos por WhatsApp al {WA} para coordinar su visita.' + TAGS)
        return 'carrusel', S, cap
    p = prop_de('post_tarde', L)
    return 'carrusel', carrusel_de(p), caption(p)

def pieza_reel_propiedad(L, G):
    p = prop_de('reel_propiedad', L)
    S = [portada(p)] + [dict(v='foto', foto=f) for f in p['fotos'][1:5]] + [dict(v='cta')]
    return 'reel', S, caption(p)

def pieza_historia_noche(L, G):
    p = prop_de('historia_noche', L)
    if disp(p):
        return 'historia', [dict(v='datos', k='Disponibles hoy', titulo=p['title'], lugar=lugar(p), datos=[],
                                 unidades=[dict(n=u['n'], p=usd(u['p'])) for u in disp(p)[:9]], nota=nota(p))], None
    return 'historia', [portada(p)], None

PIEZAS = {k[6:]: v for k, v in globals().items() if k.startswith('pieza_')}

# ───────── Armar ─────────
def fotos(S, historia):
    from playwright.sync_api import sync_playwright
    os.makedirs(SAL, exist_ok=True); rutas = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1920 if historia else 1350})
        pg.add_init_script(f'window.DATOS = {json.dumps({"diapositivas": S, "historia": historia})};')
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
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ent, '-f', 'lavfi', '-t', f'{total:.2f}', '-i', 'anullsrc=r=44100:cl=stereo',
                    '-filter_complex', ';'.join(filtros), '-map', f'[{prev}]', '-map', f'{len(rutas)}:a', '-t', f'{total:.2f}',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', salida], check=True)
    return salida

# ───────── Instagram ─────────
UID, TOK = os.environ.get('IG_USER_ID'), os.environ.get('IG_ACCESS_TOKEN')
GRAPH = 'https://graph.instagram.com/v21.0' if (TOK or '').startswith('IG') else 'https://graph.facebook.com/v21.0'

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
    return pedir(f'{GRAPH}/{UID}/media_publish', data=urllib.parse.urlencode({'creation_id': cid, 'access_token': TOK}).encode(), metodo='POST').get('id')

def main():
    pieza = sys.argv[1]
    if pieza not in PIEZAS: sys.exit(f'Pieza desconocida: {pieza}. Opciones: {", ".join(PIEZAS)}')
    f = hoy().isoformat(); marca = f'marcas/{f}-{pieza.replace("_", "-")}.txt'
    armar = os.environ.get('SOLO_ARMAR') == '1'
    if not armar and os.environ.get('FORZAR') != '1' and ya_publicada(marca):
        print(f'{pieza} ya se publicó hoy.'); return
    if not armar and (not UID or not TOK):
        print('Instagram aún no está conectado (faltan los secretos IG_USER_ID e IG_ACCESS_TOKEN). No se publicó nada.'); return
    L = catalogo()
    if not L: sys.exit('No hay propiedades publicadas con fotos.')
    tipo, S, cap = PIEZAS[pieza](L, None)
    print(json.dumps({'pieza': pieza, 'tipo': tipo, 'diapositivas': len(S)}, ensure_ascii=False))
    if cap: print(cap)
    rutas = fotos(S, historia=tipo in ('historia', 'reel'))
    archivo = video(rutas) if tipo == 'reel' else None
    if cap: open(os.path.join(SAL, 'texto.txt'), 'w').write(cap)
    if armar:
        print('Armado sin publicar.'); return
    sello = f'{f}-{pieza.replace("_", "-")}'
    if tipo == 'reel':
        url = subir(open(archivo, 'rb').read(), f'ig/{sello}.mp4')
        cid = contenedor(media_type='REELS', video_url=url, caption=cap, share_to_feed='true', thumb_offset='1500'); esperar(cid)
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
    subir(b'ok', marca)

if __name__ == '__main__':
    main()
