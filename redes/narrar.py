"""Voz digital en los reels automáticos de Soy Dueño: la misma voz (Aoede, acento dominicano) que eligió Noel.
Arma un guion corto con datos reales de la propiedad, lo graba con Gemini y lo mezcla sobre la música.
Si algo falla, el reel sale como antes (solo música): nunca detiene la publicación."""
import json, os, subprocess, wave

VOZ = 'Aoede'
ESTILO = json.load(open(os.path.join(os.path.dirname(__file__), 'voz', 'gato-plaza.json')))['estilo']

def palabras(n):
    from num2words import num2words
    return num2words(int(round(n)), lang='es')

def guion(p, base_valor, desde=False):
    F = []
    sec, ciu = p.get('sector') or '', p.get('city') or ''
    lug = ciu if sec and sec.lower() in p['title'].lower() else ', '.join(x for x in (sec, ciu) if x)
    F.append(f"{p['title']}, en {lug}." if lug else f"{p['title']}.")
    b, ba = int(p.get('beds') or 0), float(p.get('baths') or 0)
    if b:
        bt = (f" y {palabras(int(ba))} baños{' y medio' if ba % 1 else ''}" if ba >= 1 else '')
        F.append(f"Con {palabras(b)} {'habitación' if b == 1 else 'habitaciones'}{bt}.")
    elif float(p.get('m2') or 0) > 0:
        F.append(f"Con {palabras(float(p['m2']))} metros cuadrados.")
    if base_valor:
        mon = 'pesos' if p.get('prd') else 'dólares'
        w = palabras(base_valor); w += ' de' if w.endswith(('millón', 'millones')) else ''
        F.append(f"{'Desde' if desde else 'Por'} {w} {mon}{', negociable' if p.get('neg') else ''}.")
    F.append('Escríbanos por WhatsApp o entre a soydueno punto com.')
    import re
    return [re.sub(r'\bIII\b', 'tres', re.sub(r'\bII\b', 'dos', re.sub(r'\bIV\b', 'cuatro', f))) for f in F]

def grabar(frases, salida):
    """Graba cada frase y las une con pausas cortas. Devuelve (ruta, segundos) o None."""
    if not os.environ.get('GEMINI_KEY'): return None
    try:
        import sys; sys.path.insert(0, os.path.dirname(__file__)); import voz as V
        pcm = b''; pausa = b'\x00\x00' * int(24000 * 0.35)
        for f in frases:
            a, _ = V.decir(f, VOZ, ESTILO); pcm += a + pausa
        with wave.open(salida, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        return salida, len(pcm) / 48000
    except BaseException as e:
        print('Sin voz (sale solo con música):', str(e)[:200]); return None

def mezclar(video, voz, salida):
    """Pone la voz encima de la música del video (la música baja). Alarga el último cuadro si la voz dura más."""
    dv = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).decode())
    dz = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voz]).decode())
    extra = max(0.0, dz + 1.2 - dv)
    vf = f'tpad=stop_mode=clone:stop_duration={extra:.2f}' if extra > 0 else 'null'
    T = dv + extra
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', voz, '-filter_complex',
                    f'[0:v]{vf}[v];[0:a]apad,atrim=0:{T:.2f},volume=0.28,afade=t=out:st={max(0, T - 1.5):.2f}:d=1.5[m];'
                    f'[1:a]adelay=400|400,highpass=f=80,loudnorm=I=-15:TP=-1.5,aresample=48000[z];[m][z]amix=inputs=2:duration=first:dropout_transition=0[a]',
                    '-map', '[v]', '-map', '[a]', '-t', f'{T:.2f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', salida], check=True)
    return salida

def con_voz(video, p, base_valor, desde=False):
    try:
        r = grabar(guion(p, base_valor, desde), video.replace('.mp4', '-voz.wav'))
        return mezclar(video, r[0], video.replace('.mp4', '-voz.mp4')) if r else video
    except BaseException as e:
        print('Sin voz (sale solo con música):', str(e)[:200]); return video
