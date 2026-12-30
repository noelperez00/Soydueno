"""Banco de música para los reels de Soy Dueño con Google Lyria (Gemini API, Lyria RealTime).
Genera pistas instrumentales distintas (sin voces) para no repetir siempre la misma.
Uso: python redes/musica/lyria.py salida_dir   (clips de 30 s)   Lee GEMINI_KEY."""
import base64, json, os, sys, time, urllib.request, urllib.error
API = 'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'
MODELOS = ['lyria-3-clip-preview']
KEY = os.environ['GEMINI_KEY']

ESTILOS = {
    'bachata-suave': ('Instrumental bachata with soft requinto guitar, gentle bongos and bass, warm, elegant, Caribbean, no vocals', 128),
    'tropical-house': ('Smooth tropical house, marimba and plucked synths, warm sunset vibe, upbeat but classy, no vocals', 112),
    'guitarra-latina': ('Acoustic Latin pop guitar, light percussion, optimistic and fresh, modern, no vocals', 100),
    'piano-lounge': ('Elegant lounge jazz piano trio, brushed drums, upright bass, luxury and calm, no vocals', 92),
    'merengue-elegante': ('Soft elegant instrumental merengue with tambora, güira and saxophone, festive but tasteful, no vocals', 132),
    'cinematico': ('Uplifting cinematic strings and piano, inspiring, real estate showcase, no vocals', 96),
    'deep-house': ('Luxury deep house, soft four-on-the-floor, warm chords, sophisticated, no vocals', 120),
    'son-lounge': ('Cuban son lounge with tres guitar, congas and soft trumpet, relaxed and classy, no vocals', 104),
    'lofi-caribe': ('Chill lo-fi beat with Caribbean steel pan touches, relaxed, warm, no vocals', 84),
    'afro-moderno': ('Modern afrobeat groove with clean guitars and light percussion, positive energy, no vocals', 106),
}

def una(nombre, texto, sal):
    cuerpo = {'contents': [{'parts': [{'text': texto + '. Instrumental only, no vocals, no singing, no lyrics. Clean mix for a real estate video.'}]}]}
    err = ''
    for m in MODELOS:
        for intento in range(3):
            r = urllib.request.Request(API.format(m=m), data=json.dumps(cuerpo).encode(), headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
            try:
                with urllib.request.urlopen(r, timeout=300) as x: d = json.load(x)
                for prt in d['candidates'][0]['content']['parts']:
                    if 'inlineData' in prt:
                        ext = 'wav' if 'wav' in prt['inlineData'].get('mimeType', '') else 'mp3'
                        open(f'{sal}/{nombre}.{ext}', 'wb').write(base64.b64decode(prt['inlineData']['data']))
                        print(nombre, m, ext); return
                err = f'{m}: sin audio'
            except urllib.error.HTTPError as e:
                err = f'{m}: HTTP {e.code} {e.read()[:200]!r}'; time.sleep(5 * (intento + 1))
            except Exception as e:
                err = f'{m}: {e}'; time.sleep(4)
    print('No salió', nombre, err)

def main():
    sal = sys.argv[1]; os.makedirs(sal, exist_ok=True)
    for n, (t, b) in ESTILOS.items(): una(n, f'{t}, around {b} BPM', sal)

main()
