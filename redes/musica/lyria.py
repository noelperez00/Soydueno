"""Banco de música para los reels de Soy Dueño con Google Lyria (Gemini API, Lyria RealTime).
Genera pistas instrumentales distintas (sin voces) para no repetir siempre la misma.
Uso: python redes/musica/lyria.py salida_dir [segundos]   Lee GEMINI_KEY."""
import asyncio, os, sys, wave
from google import genai
from google.genai import types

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

async def una(cliente, nombre, texto, bpm, seg, sal):
    datos = bytearray(); objetivo = seg * 48000 * 2 * 2
    async with cliente.aio.live.music.connect(model='models/lyria-realtime-exp') as s:
        await s.set_weighted_prompts(prompts=[types.WeightedPrompt(text=texto, weight=1.0)])
        await s.set_music_generation_config(config=types.LiveMusicGenerationConfig(bpm=bpm, temperature=1.0))
        await s.play()
        async for m in s.receive():
            sc = getattr(m, 'server_content', None)
            if sc and sc.audio_chunks:
                for c in sc.audio_chunks: datos += c.data
            if len(datos) >= objetivo: break
        try: await s.stop()
        except Exception: pass
    with wave.open(f'{sal}/{nombre}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes(bytes(datos[:objetivo]))
    print(nombre, round(len(datos) / 192000, 1), 's')

async def main():
    sal = sys.argv[1]; seg = int(sys.argv[2]) if len(sys.argv) > 2 else 45; os.makedirs(sal, exist_ok=True)
    cliente = genai.Client(api_key=os.environ['GEMINI_KEY'], http_options={'api_version': 'v1alpha'})
    for n, (t, b) in ESTILOS.items():
        try: await asyncio.wait_for(una(cliente, n, t, b, seg, sal), timeout=seg * 4 + 60)
        except Exception as e: print('No salió', n, str(e)[:200])

asyncio.run(main())
