"""Reel diario con la presentadora digital de Soy Dueño.

Arma un reel de unos 24 segundos sobre la propiedad del día:
  1. Gancho (8 s): la presentadora dice en qué zona y por cuánto al mes se puede ser dueño.
  2. Lo bueno (8 s): habla de la propiedad y se ven las fotos reales con los datos encima.
  3. Cierre (8 s): un cierre ya grabado que invita a la página y a WhatsApp.
Las cifras salen de soydueno.com; la voz se revisa con Gemini y, si no dice la cifra correcta,
se vuelve a grabar (máximo 2 intentos). Si algo falla, no se publica nada y queda el reel de fotos.

Uso (lo corre el flujo «Reel diario»): python redes/reel_diario.py [armar|publicar]
Necesita GEMINI_KEY, IG_ACCESS_TOKEN y, para publicar, el permiso id-token de GitHub.
"""
import base64, json, os, re, subprocess, sys, time, unicodedata, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import campana as C
from num2words import num2words
from PIL import Image, ImageDraw, ImageFont

API = 'https://generativelanguage.googleapis.com/v1beta'
KEY = os.environ.get('GEMINI_KEY', '')
MODELO = 'gemini-omni-1.2-flash'
AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, 'reels', 'base')
FT = os.path.join(AQUI, 'plantilla', 'fuentes')
D = os.path.join(AQUI, 'salida', 'reel-diario')
W, H = 1080, 1920
NAVY = (12, 47, 72); BLUE = (20, 95, 156); RED = (180, 35, 24)

PERSONA = ('The same woman from the reference photo: Dominican real estate advisor in her early 30s, long dark wavy hair, '
           'tailored navy blue blazer over a white blouse. Photorealistic vertical 9:16 video, filmed like a handheld smartphone '
           'selfie, natural light, warm and energetic. She speaks in natural Dominican Caribbean Spanish, clear and friendly, with '
           'correct lip sync, about 8 seconds. The video starts directly on her, with no fade or transition. '
           'No subtitles, no on-screen text, no logos, no music.')
ESCENAS = [
    'she walks slowly toward the camera on a tree-lined sidewalk of a quiet residential neighborhood in Santiago, Dominican Republic, at golden hour, low-rise houses and palm trees behind her.',
    'she stands on a modern apartment balcony with a view of Santiago city and green hills in the late afternoon, smiling at the camera.',
    'she is in the lobby of a modern residential building with bright natural light and plants, walking toward the camera.',
    'she stands next to a palm-lined avenue in Santiago, Dominican Republic, in the morning, cars passing softly in the background.',
    'she is in a bright, modern, empty living room with large windows, gesturing toward the space as she talks.',
]

f = lambda n, s: ImageFont.truetype(os.path.join(FT, n), s)

# ───────── Textos (todas las cifras salen del catálogo) ─────────
def palabras(n):
    return num2words(int(round(n)), lang='es')

def articulo(tp):
    return 'una' if tp.endswith('a') else 'un'

def banos(b):
    b = float(b or 0)
    if not b: return ''
    e = int(b); t = 'un baño' if e == 1 else f'{palabras(e)} baños'
    return t + (' y medio' if b - e >= .5 else '')

def guion(p):
    tp = (p.get('type') or 'propiedad').lower(); c = C.cuota(p); mon = 'pesos' if p.get('prd') else 'dólares'
    zona = p.get('sector') or p.get('city') or 'Santiago'
    a = f'¿Usted sabía que en {zona} puede ser dueño de {articulo(tp)} {tp} por {palabras(c)} {mon} al mes?'
    x = []
    n = int(p.get('beds') or 0)
    if n: x.append(f'{palabras(n)} habitaci{"ón" if n == 1 else "ones"}')
    if banos(p.get('baths')): x.append(banos(p.get('baths')))
    m2 = float(p.get('m2') or 0)
    if not x and m2: x.append(f'{"desde " if C.disp(p) else ""}{palabras(m2)} metros cuadrados')
    b = ('Tiene ' + ', '.join(x[:-1]) + (' y ' if len(x) > 1 else '') + x[-1] + '. ') if x else ''
    if p.get('estado') == 'Lista': b += 'Está lista para entregar.'
    elif p.get('estado') in C.OBRA and C.entrega(p): b += f'Se entrega en {C.entrega(p)}.'
    U = C.disp(p)
    if 0 < len(U) <= 3: b += ' Queda una sola.' if len(U) == 1 else f' Quedan solo {palabras(len(U))}.'
    elif len(U) > 3: b += f' Hay {palabras(len(U))} disponibles.'
    return a, b.strip()

def norm(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9 ]', ' ', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))

# ───────── Google ─────────
def pedir(url, cuerpo=None, crudo=False, timeout=300):
    r = urllib.request.Request(url, data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
                               headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=timeout) as x:
        return x.read() if crudo else json.load(x)

def bajar(uri):
    nombre = 'files/' + uri.split('/files/')[1].split(':')[0].split('?')[0]
    for _ in range(90):
        fi = pedir(f'{API}/{nombre}')
        if fi.get('state') == 'ACTIVE': break
        if fi.get('state') == 'FAILED': raise RuntimeError('Google no terminó el video.')
        time.sleep(5)
    return pedir(f'{API}/{nombre}:download?alt=media', crudo=True)

def grabar(texto, escena, salida):
    foto = open(os.path.join(BASE, 'presentadora.jpg'), 'rb').read()
    prompt = f'{PERSONA} Scene: {escena} She says, pronouncing every number very clearly and exactly: "{texto}"'
    cuerpo = {'model': MODELO, 'input': [{'type': 'image', 'data': base64.b64encode(foto).decode(), 'mime_type': 'image/jpeg'},
                                         {'type': 'text', 'text': prompt}],
              'store': True, 'background': False, 'stream': False,
              'response_format': {'type': 'video', 'aspect_ratio': '9:16', 'resolution': '1080p', 'delivery': 'uri'},
              'generation_config': {'video_config': {'task': 'image_to_video'}}}
    res = pedir(f'{API}/interactions', cuerpo, timeout=1500)
    vid = None
    for paso in res.get('steps', []):
        for c in paso.get('content', []) or []:
            if c.get('type') == 'video': vid = c
    if not vid: raise RuntimeError('Google no devolvió video.')
    open(salida, 'wb').write(base64.b64decode(vid['data']) if vid.get('data') else bajar(vid['uri']))

def oir(archivo):
    v = open(archivo, 'rb').read()
    r = pedir(f'{API}/models/gemini-3.5-flash:generateContent', {'contents': [{'parts': [
        {'inlineData': {'mimeType': 'video/mp4', 'data': base64.b64encode(v).decode()}},
        {'text': 'Transcribe exactly what the woman says in Spanish, word by word, writing numbers as words. Reply with the transcription only.'}]}]})
    return r['candidates'][0]['content']['parts'][0]['text']

def toma(texto, escena, salida, clave):
    """Graba y revisa que la voz diga la frase clave (la cifra). Hasta 2 intentos."""
    for i in range(2):
        grabar(texto, escena, salida)
        oido = oir(salida); print('Dice:', oido, flush=True)
        o = norm(oido); dig = re.sub(r'\D', '', clave)
        junto = lambda x: norm(x).replace('punto', '').replace(' ', '')
        if re.search(r'\b(\w+) \1\b', ' '.join(o.split())):
            print('Repite una palabra; se vuelve a grabar.', flush=True); continue
        if norm(clave) in o or junto(clave) in junto(oido) or (dig and dig in re.sub(r'\D', '', oido)): return True
        print('No dijo bien:', clave, flush=True)
    return False

# ───────── Capas con los datos ─────────
logo = None
def cabecera(im):
    global logo
    if logo is None:
        import cairosvg, io
        logo = Image.open(io.BytesIO(cairosvg.svg2png(url=os.path.join(AQUI, 'plantilla', 'logo_blanco.svg'), output_width=380))).convert('RGBA')
    g = Image.new('RGBA', (W, 260)); gd = ImageDraw.Draw(g)
    for y in range(260): gd.line([(0, y), (W, y)], fill=(*NAVY, int(200 * (1 - y / 260) ** 1.3)))
    im.alpha_composite(g, (0, 0)); im.alpha_composite(logo, (int(W / 2 - logo.width / 2), 70))

def pastilla(d, y, t, F, bg=(255, 255, 255, 235), fg=NAVY, pad=(34, 18)):
    b = d.textbbox((0, 0), t, font=F); w, h = b[2] - b[0], b[3] - b[1]; x0 = W / 2 - (w / 2 + pad[0])
    d.rounded_rectangle([x0, y, x0 + w + 2 * pad[0], y + h + 2 * pad[1]], radius=18, fill=bg)
    d.text((x0 + pad[0] - b[0], y + pad[1] - b[1]), t, font=F, fill=fg)

def sub(d, t, y=1400):
    """Subtítulo sobrio: texto blanco sobre una franja azul marino translúcida, como un noticiero."""
    F = f('Inter-SemiBold.otf', 46); L, l = [], ''
    for p in t.split():
        if d.textlength(l + ' ' + p, font=F) > 860 and l: L.append(l); l = p
        else: l = (l + ' ' + p).strip()
    L.append(l)
    alto = 64 * len(L) + 44; ancho = max(d.textlength(x, font=F) for x in L) + 72
    d.rounded_rectangle([W / 2 - ancho / 2, y - 22, W / 2 + ancho / 2, y - 22 + alto], radius=20, fill=(*NAVY, 215))
    for i, s in enumerate(L):
        d.text((W / 2, y + 32 + i * 64), s, font=F, fill='white', anchor='mm')

def nota(d, t, y=1868):
    d.text((W / 2, y), t, font=f('Inter-Medium.otf', 26), fill=(255, 255, 255, 200), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, 130))

def capa(nombre, dibujar):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); cabecera(im); dibujar(im, d)
    ruta = os.path.join(D, nombre + '.png'); im.save(ruta); return ruta

def capas(p, a, b):
    c = C.cuota_txt(p); zona = C.lugar(p); pre = C.precio(p)
    t1a = capa('t1a', lambda im, d: (pastilla(d, 300, f'{p["title"]} · {zona}', f('Inter-SemiBold.otf', 38)), sub(d, a), nota(d, 'Presentadora digital')))
    def t1b_(im, d):
        pastilla(d, 300, f'{p["title"]} · {zona}', f('Inter-SemiBold.otf', 38))
        pastilla(d, 1180, f'{c} al mes', f('Inter-Bold.otf', 92), bg=(*BLUE, 245), fg=(255, 255, 255), pad=(46, 26))
        pastilla(d, 1350, f'{C.ini_pct(p):g} % de inicial · {C.ANOS} años', f('Inter-SemiBold.otf', 40))
        nota(d, 'Presentadora digital')
    t1b = capa('t1b', t1b_)
    t2a = capa('t2a', lambda im, d: (sub(d, b), nota(d, 'Presentadora digital')))
    def t2b_(im, d):
        y = 1120
        sp = ' · '.join((f'Desde {v} {n.lower().replace(" (desde)", "").replace(" desde", "")}' if 'desde' in n.lower() else f'{v} {n.lower()}') for v, n in C.specs(p))
        for t in [x for x in (sp, pre) if x]:
            pastilla(d, y, t, f('Inter-Bold.otf', 54)); y += 124
        u = C.urgencia(p)
        if u: pastilla(d, y, u, f('Inter-Bold.otf', 54), bg=(*RED, 245), fg=(255, 255, 255))
        nota(d, 'Imágenes del proyecto' if p.get('estado') not in C.OBRA else 'Imágenes de referencia del proyecto')
    t2b = capa('t2b', t2b_)
    def fin_(im, d):
        im.alpha_composite(Image.new('RGBA', (W, H), (*NAVY, 238)))
        big = logo.resize((720, int(720 * logo.height / logo.width))); im.alpha_composite(big, (int(W / 2 - big.width / 2), 560))
        d.text((W / 2, 1050), p['title'], font=f('Inter-Bold.otf', 54), fill='white', anchor='mm')
        d.text((W / 2, 1125), f'{c} al mes · {pre}', font=f('Inter-SemiBold.otf', 40), fill=(200, 216, 230), anchor='mm')
        pastilla(d, 1210, 'soydueno.com', f('Inter-Bold.otf', 60))
        d.text((W / 2, 1420), f'WhatsApp {C.WA}', font=f('Inter-SemiBold.otf', 48), fill='white', anchor='mm')
    fin = capa('fin', fin_)
    return t1a, t1b, t2a, t2b, fin

def fotos_mp4(p):
    """5 tomas reales de 1.2 s con acercamiento lento."""
    F = [u for u in p['fotos'][1:] if not re.search(r'\.(mp4|mov|webm)$', u, re.I)][:5] or p['fotos'][:1]
    partes = []
    for i, u in enumerate(F):
        j = os.path.join(D, f'f{i}.jpg'); open(j, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (SoyDueno redes)'}), timeout=60).read())
        try:
            import mejorar
            if not mejorar.ya_ajustada(u): j = mejorar.archivo(j, os.path.join(D, f'm{i}.jpg'))
        except Exception as e: print('Foto sin ajuste:', str(e)[:120])
        o = os.path.join(D, f'f{i}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-t', '1.25', '-i', j, '-vf',
                        f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},zoompan=z='min(1.0+0.0018*on,1.08)':d=38:s={W}x{H}:fps=30,format=yuv420p",
                        '-frames:v', '37', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', o], check=True)
        partes.append(o)
    lst = os.path.join(D, 'fotos.txt'); open(lst, 'w').write(''.join(f"file '{x}'\n" for x in partes))
    salida = os.path.join(D, 'fotos.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', salida], check=True)
    return salida, len(partes) * 37 / 30

def armar(p, va, vb, a, b):
    t1a, t1b, t2a, t2b, fin = capas(p, a, b)
    fm, df = fotos_mp4(p); cierre = cierre_del_dia()
    pb = max(1.5, 8 - df)  # parte de la presentadora antes de las fotos
    salida = os.path.join(D, 'reel.mp4')
    fc = (f"[0:v]fps=30,scale={W}:{H},setsar=1,trim=0:8,setpts=PTS-STARTPTS[a];"
          f"[1:v]fps=30,scale={W}:{H},setsar=1,trim=0:{pb:.2f},setpts=PTS-STARTPTS[b1];"
          f"[3:v]fps=30,scale={W}:{H},setsar=1,trim=0:{8 - pb:.2f},setpts=PTS-STARTPTS[b2];"
          f"[2:v]fps=30,scale={W}:{H},setsar=1,trim=0:8,setpts=PTS-STARTPTS[c];"
          "[a][b1][b2][c]concat=n=4:v=1:a=0[v0];"
          "[v0][4:v]overlay=enable='between(t,0,4.2)'[v1];[v1][5:v]overlay=enable='between(t,4.2,8)'[v2];"
          f"[v2][6:v]overlay=enable='between(t,8,{8 + pb:.2f})'[v3];[v3][7:v]overlay=enable='between(t,{8 + pb:.2f},16)'[v4];"
          "[v4][8:v]overlay=enable='gte(t,21)'[v];"
          "[0:a]atrim=0:8,asetpts=PTS-STARTPTS[x];[1:a]atrim=0:8,asetpts=PTS-STARTPTS[y];[2:a]atrim=0:8,asetpts=PTS-STARTPTS[z];"
          "[x][y][z]concat=n=3:v=0:a=1,loudnorm=I=-14:TP=-1.5[au]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', va, '-i', vb, '-i', cierre, '-i', fm,
                    '-i', t1a, '-i', t1b, '-i', t2a, '-i', t2b, '-i', fin, '-filter_complex', fc, '-map', '[v]', '-map', '[au]',
                    '-t', '24', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', salida], check=True)
    return salida

CIERRE = 'Vea todas las fotos y calcule su cuota en soy dueño punto com. ¡Escríbanos por WhatsApp!'
N_CIERRES = 2

def cierre_del_dia():
    """Cierres ya grabados (la presentadora dice «soy dueño punto com»); se alternan cada día."""
    for k in range(N_CIERRES):
        n = (C.k_dia() + k) % N_CIERRES + 1; r = os.path.join(D, f'cierre-{n}.mp4')
        try:
            open(r, 'wb').write(urllib.request.urlopen(C.PUBLICO + f'veo/cierre-{n}.mp4', timeout=120).read()); return r
        except urllib.error.HTTPError: continue
    return os.path.join(BASE, 'cierre-1.mp4')

def grabar_cierres():
    os.makedirs(D, exist_ok=True)
    for n in range(1, N_CIERRES + 1):
        r = os.path.join(D, f'cierre-{n}.mp4')
        if toma(CIERRE, ESCENAS[(n * 2 + 1) % len(ESCENAS)], r, 'soy dueno punto com'):
            print('Cierre', n, C.subir(open(r, 'rb').read(), f'veo/cierre-{n}.mp4'))
        else: print('Cierre', n, 'no salió bien')

def elegir(L):
    L = [p for p in L if C.cuota(p) and len(p.get('fotos') or []) >= 3]
    return C.menos_reciente(L) if L else None

def main():
    modo = sys.argv[1] if len(sys.argv) > 1 else 'armar'
    hoy = C.hoy().isoformat(); marca = f'marcas/{hoy}-reel-presentadora.txt'
    if modo == 'publicar' and os.environ.get('FORZAR') != '1' and C.ya_publicada(marca):
        print('El reel de hoy ya salió.'); return
    # GitHub a veces corre su horario con horas de atraso: de noche o de madrugada no se publica otro.
    if modo == 'publicar' and os.environ.get('FORZAR') != '1' and not (C.datetime.datetime.now(C.RD).weekday() in C.DIAS_PRESENTADORA and 18 <= C.datetime.datetime.now(C.RD).hour <= 20):
        print('Fuera de horario: el reel con presentadora sale lunes, miércoles y viernes de 6:00 a 8:59 p. m.'); return
    if not KEY: sys.exit('Falta la clave de Google (GEMINI_KEY). No se grabó nada.')
    if modo == 'cierres': return grabar_cierres()
    p = elegir(C.catalogo())
    if not p: sys.exit('No hay una propiedad con cuota y fotos para el reel.')
    os.makedirs(D, exist_ok=True)
    a, b = guion(p); print('Propiedad:', p['id']); print('Gancho:', a); print('Detalle:', b, flush=True)
    k = C.k_dia(); va, vb = os.path.join(D, 'a.mp4'), os.path.join(D, 'b.mp4')
    clave_a = palabras(C.cuota(p))
    if not toma(a, ESCENAS[k % len(ESCENAS)], va, clave_a): sys.exit('La presentadora no dijo bien la cuota. No se publica.')
    clave_b = b.split('.')[0].replace('Tiene ', '').replace('desde ', '')[:30] if b else ''
    if not toma(b or 'Vea todas las fotos en soydueno punto com.', ESCENAS[(k + 2) % len(ESCENAS)], vb, clave_b.split(',')[0]):
        sys.exit('La presentadora no dijo bien los datos. No se publica.')
    reel = armar(p, va, vb, a, b)
    tp = (p.get('type') or 'inmueble').lower()
    cap = (f'{"Desde " if C.disp(p) else ""}{C.cuota_txt(p)} al mes por {articulo(tp)} {tp} en {C.lugar(p)}.\n\n'
           + C.caption(p).split('\n\n', 1)[1].replace(C.TAGS, '') + '\n\nVideo con presentadora digital e imágenes del proyecto.' + C.TAGS)
    open(os.path.join(D, 'texto.txt'), 'w').write(cap); print(cap)
    if modo != 'publicar':
        print('Armado sin publicar. Para verlo:', C.subir(open(reel, 'rb').read(), f'ig/prueba-{hoy}-reel-presentadora-{int(time.time())}.mp4')); return
    if not C.UID or not C.TOK: sys.exit('Instagram no está conectado a Soy Dueño. No se publicó nada.')
    C.publicar_pieza('reel', None, reel, cap, f'{hoy}-reel-presentadora')
    C.subir(b'ok', marca); C.anotar(p)

if __name__ == '__main__':
    main()
