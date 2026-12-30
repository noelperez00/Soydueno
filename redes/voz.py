"""Voz digital para los videos de Soy Dueño (Gemini TTS). Una frase por archivo, para poner cada texto en su momento.
Uso: python redes/voz.py guion.json salida_dir   (guion: {"voces": ["Charon", ...], "estilo": "...", "frases": ["...", ...]})
Lee la clave del secreto GEMINI_KEY. Escribe salida_dir/<voz>/<n>.wav (24 kHz, mono)."""
import base64, json, os, sys, time, urllib.request, urllib.error, wave

API = 'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'
MODELOS = ['gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts']
KEY = os.environ['GEMINI_KEY']

def decir(texto, voz, estilo):
    cuerpo = {'contents': [{'parts': [{'text': f'{estilo}\n\n{texto}'}]}],
              'generationConfig': {'responseModalities': ['AUDIO'],
                                   'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voz}}}}}
    err = ''
    for m in MODELOS:
        for intento in range(4):
            r = urllib.request.Request(API.format(m=m), data=json.dumps(cuerpo).encode(),
                                       headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
            try:
                with urllib.request.urlopen(r, timeout=180) as x: d = json.load(x)
                c = (d.get('candidates') or [{}])[0]
                if 'content' not in c: raise ValueError(f"sin audio ({c.get('finishReason')}, {str(d.get('promptFeedback'))[:120]})")
                p = c['content']['parts'][0]['inlineData']['data']
                return base64.b64decode(p), m
            except urllib.error.HTTPError as e:
                err = f'{m}: HTTP {e.code} {e.read()[:200]!r}'; time.sleep(4 * (intento + 1))
            except Exception as e:
                err = f'{m}: {e}'; time.sleep(3)
    raise SystemExit('No se pudo grabar la voz. ' + err)

def una_voz(g, voz, sal):
    os.makedirs(f'{sal}/{voz}', exist_ok=True)
    for n, fr in enumerate(g['frases'], 1):
        try: pcm, m = decir(fr, voz, g['estilo'])
        except SystemExit as e: print(voz, n, e); continue
        with wave.open(f'{sal}/{voz}/{n}.wav', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        print(voz, n, m, round(len(pcm) / 48000, 2), 's', flush=True)

def main():
    from concurrent.futures import ThreadPoolExecutor
    g = json.load(open(sys.argv[1])); sal = sys.argv[2]
    with ThreadPoolExecutor(len(g['voces'])) as ex: list(ex.map(lambda v: una_voz(g, v, sal), g['voces']))

if __name__ == '__main__': main()
