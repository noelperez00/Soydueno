"""Soy Dueño con Google: fotos (Gemini Image) y videos con voz (Veo 3.1), por la API de Gemini.

Uso (lo corre el flujo «Videos con Google»):
  python redes/veo.py imagen "<texto>" <nombre> [cantidad]
  python redes/veo.py video  "<texto>" <nombre>      (REF=<foto de referencia ya subida a veo/>)
  python redes/veo.py oir    "-" <nombre>             (Gemini revisa el video: voz, acento y defectos)
Lee la clave del secreto GEMINI_KEY. Sube el resultado a redes/veo/<nombre>.
"""
import base64, io, json, os, sys, time, urllib.request, urllib.error
from PIL import Image

API = 'https://generativelanguage.googleapis.com/v1beta'
KEY = os.environ['GEMINI_KEY']
MODELO_VEO = os.environ.get('MODELO') or 'veo-3.1-generate-preview'
SUBIR = 'https://iupuqxexefuypcypdpil.supabase.co/functions/v1/redes-subir'
PUBLICO = 'https://iupuqxexefuypcypdpil.supabase.co/storage/v1/object/public/redes/'

def pedir(url, cuerpo=None, metodo=None, crudo=False):
    r = urllib.request.Request(url, data=json.dumps(cuerpo).encode() if cuerpo is not None else None, method=metodo,
                               headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=300) as x:
            return x.read() if crudo else json.load(x)
    except urllib.error.HTTPError as e:
        sys.exit(f'Error {e.code} de Google: {e.read().decode()[:800]}')

def subir(datos, nombre):
    os.makedirs('gen', exist_ok=True); open(os.path.join('gen', os.path.basename(nombre)), 'wb').write(datos)
    u = os.environ['ACTIONS_ID_TOKEN_REQUEST_URL'] + '&audience=soydueno-redes'
    t = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'Authorization': 'Bearer ' + os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']})))['value']
    r = urllib.request.Request(f'{SUBIR}?nombre=veo/{nombre}', data=datos, method='POST', headers={'Authorization': 'Bearer ' + t, 'Content-Type': 'application/octet-stream'})
    return json.load(urllib.request.urlopen(r, timeout=120))['url']

def imagen(texto, nombre, n=4, ref=None):
    partes_ref = []
    if ref:
        foto = urllib.request.urlopen(PUBLICO + 'veo/' + ref, timeout=60).read()
        partes_ref = [{'inlineData': {'mimeType': 'image/jpeg', 'data': base64.b64encode(foto).decode()}},
                      {'text': 'Keep exactly the same person from this reference photo (same face, hair, skin tone, clothing style).'}]
    for k in range(1, n + 1):
        r = pedir(f'{API}/models/gemini-2.5-flash-image:generateContent', {
            'contents': [{'parts': partes_ref + [{'text': texto + ' Vertical 9:16 portrait.'}]}]})
        partes = r.get('candidates', [{}])[0].get('content', {}).get('parts', [])
        datos = next((p['inlineData']['data'] for p in partes if 'inlineData' in p), None)
        if not datos: print('Sin imagen en la respuesta', k, json.dumps(r)[:400]); continue
        im = Image.open(io.BytesIO(base64.b64decode(datos))).convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=92)
        print('FOTO', k, subir(b.getvalue(), f'{nombre}-{k}.jpg'))

def video(texto, nombre, ref=None):
    inst = {'prompt': texto}
    if ref:
        foto = urllib.request.urlopen(PUBLICO + 'veo/' + ref, timeout=60).read()
        inst['image'] = {'bytesBase64Encoded': base64.b64encode(foto).decode(), 'mimeType': 'image/jpeg'}
    par = {'aspectRatio': '9:16', 'resolution': '1080p',
           'negativePrompt': 'cartoon, low quality, blurry, distorted face, extra fingers, subtitles, captions, on-screen text, watermark'}
    try:
        op = pedir(f'{API}/models/{MODELO_VEO}:predictLongRunning', {'instances': [inst], 'parameters': par})
    except SystemExit as e:
        print('1080p no disponible, uso 720p:', str(e)[:200]); par.pop('resolution')
        op = pedir(f'{API}/models/{MODELO_VEO}:predictLongRunning', {'instances': [inst], 'parameters': par})
    nombre_op = op['name']; print('Generando', nombre_op)
    for _ in range(60):
        time.sleep(10)
        op = pedir(f'{API}/{nombre_op}')
        if op.get('done'): break
    if not op.get('done'): sys.exit('Google tardó demasiado.')
    if 'error' in op: sys.exit('Google no pudo: ' + json.dumps(op['error'])[:600])
    uri = op['response']['generateVideoResponse']['generatedSamples'][0]['video']['uri']
    print('VIDEO', subir(pedir(uri, crudo=True), f'{nombre}.mp4'))


def oir(nombre):
    v = urllib.request.urlopen(PUBLICO + 'veo/' + nombre + '.mp4', timeout=120).read()
    r = pedir(f'{API}/models/gemini-2.5-flash:generateContent', {'contents': [{'parts': [
        {'inlineData': {'mimeType': 'video/mp4', 'data': base64.b64encode(v).decode()}},
        {'text': 'Transcribe exactly what the person says, word by word. Then rate in Spanish: accent (Dominican/Caribbean?), voice quality, lip sync, and visual defects (face, hands, any text on screen). Be critical.'}]}]})
    print('OIDO', r['candidates'][0]['content']['parts'][0]['text'])

if __name__ == '__main__':
    modo, texto, nombre = sys.argv[1], sys.argv[2], sys.argv[3]
    ref = os.environ.get('REF') or None
    if modo == 'imagen': imagen(texto, nombre, int(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4] else 4, ref)
    elif modo == 'video': video(texto, nombre, ref)
    elif modo == 'oir': oir(nombre)
    elif modo == 'probar':
        import hashlib
        print('CLAVE largo', len(KEY), '· empieza con AIza:', KEY.startswith('AIza'), '· espacios:', KEY != KEY.strip(),
              '· huella', hashlib.sha256(KEY.encode()).hexdigest()[:8], flush=True)
        r = pedir(f'{API}/models?pageSize=200')
        L = [m['name'] for m in r.get('models', [])]
        print('MODELOS', len(L), [x for x in L if 'veo' in x or 'image' in x])
    else: sys.exit('Modo desconocido: ' + modo)
