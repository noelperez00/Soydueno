"""Música original de Soy Dueño, compuesta por código (sin derechos de terceros).
Genera pistas cortas y suaves para los reels: elegante (piano y colchón) y moderno (con ritmo suave)."""
import numpy as np, subprocess, os, wave
SR = 44100
rng = np.random.default_rng(7)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(n, a, d, s, r):
    a, d, r = int(a * SR), int(d * SR), int(r * SR); s_n = max(0, n - a - d - r)
    return np.concatenate([np.linspace(0, 1, a, False), np.linspace(1, s, d, False), np.full(s_n, s), np.linspace(s, 0, r)])[:n]
def piano(m, dur, vel=.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    mod = np.sin(2 * np.pi * f * t) * 1.2 * np.exp(-t * 2.5)                      # piano eléctrico (FM suave)
    x = np.sin(2 * np.pi * f * t + mod) + .25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4)
    return x * np.exp(-t * 1.1) * env(n, .004, .1, .7, .25) * vel
def pad(ms, dur, vel=.12):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for dt in (-.07, 0, .07):
            ph = rng.random() * 6.28; f = hz(m) * 2 ** (dt / 12)
            x += np.sin(2 * np.pi * f * t + ph) + .3 * np.sin(4 * np.pi * f * t + ph)
    lp = np.convolve(x, np.ones(18) / 18, 'same')
    return lp / len(ms) / 3 * env(n, .9, .5, .9, 1.2) * vel
def kick(vel=.55):
    n = int(.35 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (48 + 70 * np.exp(-t * 30)) * t) * np.exp(-t * 9) * vel
def shaker(vel=.05):
    n = int(.09 * SR); w = rng.standard_normal(n); w = w - np.convolve(w, np.ones(6) / 6, 'same')
    return w * np.exp(-np.arange(n) / SR * 45) * vel
def reverb(x, sec=2.2, mix=.28):
    n = int(sec * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2)
    ir = np.convolve(ir, np.ones(30) / 30, 'same'); ir /= np.abs(ir).sum() / 8
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    return x * (1 - mix) + w * mix
def poner(buf, x, t):
    i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i]
# Progresión cálida en Re mayor: Dmaj9 – Bm9 – Gmaj9 – A6/9 (acordes con séptimas y novenas, sonido de lujo)
PROG = [(50, [62, 66, 69, 73, 76]), (47, [62, 66, 69, 71, 73]), (43, [59, 62, 66, 69, 74]), (45, [61, 64, 66, 69, 71])]
def pista(nombre, bpm, ritmo, seg=32):
    b = 60 / bpm; bar = 4 * b; total = int(np.ceil(seg / bar)) * bar
    L = np.zeros(int((total + 3) * SR)); R = np.zeros_like(L)
    k = 0; t0 = 0.0
    while t0 < total - .01:
        bajo, ac = PROG[k % 4]
        P = pad(ac[:4], bar + 1.0)
        poner(L, P, t0); poner(R, np.roll(P, 300), t0)
        poner(L, piano(bajo - 12 + 12, bar, .32), t0); poner(R, piano(bajo, bar, .32), t0)
        # arpegio de piano, delicado
        patron = [0, 2, 1, 3, 4, 3, 1, 2] if ritmo else [0, 2, 3, 4]
        paso = bar / len(patron)
        for i, idx in enumerate(patron):
            v = .22 + .05 * (i % 2 == 0)
            nota = piano(ac[idx], paso * 2.2, v)
            pan = .35 + .3 * (idx / 4)
            poner(L, nota * (1 - pan) * 1.4, t0 + i * paso); poner(R, nota * pan * 1.4, t0 + i * paso)
        if ritmo:
            for q in range(4):
                if q in (0, 2): poner(L, kick(), t0 + q * b); poner(R, kick(), t0 + q * b)
                for e in (0, .5):
                    s = shaker(.045 if e else .03); poner(L, s * .7, t0 + (q + e) * b + .5 * b * 0); poner(R, s, t0 + (q + e) * b)
        t0 += bar; k += 1
    L, R = reverb(L), reverb(R)
    x = np.stack([L, R], 1)[:int(seg * SR)]
    fi, fo = int(.8 * SR), int(2.0 * SR)
    x[:fi] *= np.linspace(0, 1, fi)[:, None]; x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    x = x / np.abs(x).max() * .7
    d = os.path.dirname(os.path.abspath(__file__)); w = os.path.join(d, nombre + '.wav')
    with wave.open(w, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-18:TP=-2', '-c:a', 'aac', '-b:a', '160k', os.path.join(d, nombre + '.m4a')], check=True)
    os.remove(w)
if __name__ == '__main__':
    pista('elegante', 76, False)
    pista('moderno', 92, True)
