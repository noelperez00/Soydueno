# Rótulo del solar de El Embrujo III (misma cámara que embrujo.py).
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); W, H = im.size
F = '/usr/share/fonts/opentype/inter/'
f = lambda n, s: ImageFont.truetype(F + n, s)
k = W / 1600

N=[2150236.79,2150238.24,2150245.80,2150235.71,2150225.23,2150223.45,2150221.16,2150221.25,2150215.34,2150200.27,2150196.95,2150196.23,2150189.18,2150185.56,2150173.63,2150177.53,2150173.19,2150200.42,2150226.74]
E=[324839.12,324853.46,324892.13,324904.92,324902.26,324901.81,324900.79,324900.07,324897.63,324893.79,324893.15,324895.25,324892.80,324891.71,324888.90,324865.28,324839.79,324840.11,324839.99]
PT=[(e-324839.0, n-2150173.0) for e, n in zip(E, N)]
def clip(P, xc):
    out = []
    for i in range(len(P)):
        a, b = P[i - 1], P[i]
        ia, ib = a[0] >= xc, b[0] >= xc
        if ib:
            if not ia: t = (xc - a[0]) / (b[0] - a[0]); out.append((xc, a[1] + t * (b[1] - a[1])))
            out.append(b)
        elif ia:
            t = (xc - a[0]) / (b[0] - a[0]); out.append((xc, a[1] + t * (b[1] - a[1])))
    return out
LOT = clip(PT, 7.5); CX = sum(p[0] for p in LOT) / len(LOT); CY = sum(p[1] for p in LOT) / len(LOT)
# Proyección del centro del solar (misma cámara que escena.py)
cam = np.array([CX + 28.0, CY - 92.0, 62.0]); tgt = np.array([CX, CY + 6.0, 0.0])
fw = tgt - cam; fw /= np.linalg.norm(fw)
rt = np.cross(fw, [0, 0, 1]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw)
def proj(p):
    v = np.array(p) - cam; x, y, z = v @ rt, v @ up, v @ fw
    fpx = 30 / 36 * W
    return W / 2 + fpx * x / z, H / 2 - fpx * y / z
px, py = proj((CX, CY, 0.0))

# Banda inferior con degradado
band = Image.new('RGBA', (W, int(230 * k)), (0, 0, 0, 0)); d = ImageDraw.Draw(band)
for i in range(band.height):
    a = int(215 * (i / band.height) ** 1.4)
    d.line([(0, i), (W, i)], fill=(12, 47, 72, a))
im.paste(band, (0, H - band.height), band)
d = ImageDraw.Draw(im)
m = int(56 * k)
d.text((m, H - int(96 * k)), 'El Embrujo III, Santiago', font=f('Inter-SemiBold.otf', int(44 * k)), fill='white', anchor='ls')
d.text((m, H - int(52 * k)), 'Ilustración de referencia · No es una foto del solar', font=f('Inter-Regular.otf', int(26 * k)), fill=(214, 226, 236), anchor='ls')
d.text((W - m, H - int(96 * k)), 'RD$20,000 el m²', font=f('Inter-SemiBold.otf', int(40 * k)), fill='white', anchor='rs')
d.text((W - m, H - int(52 * k)), 'RD$64,067,400', font=f('Inter-Regular.otf', int(26 * k)), fill=(214, 226, 236), anchor='rs')

# Etiqueta del solar con su línea al centro del terreno
t1, t2 = '3,203.37 m²', 'Autopista Duarte, km 2'
F1, F2 = f('Inter-Bold.otf', int(46 * k)), f('Inter-Medium.otf', int(24 * k))
w1 = d.textlength(t1, font=F1); w2 = d.textlength(t2, font=F2)
bw, bh = max(w1, w2) + int(56 * k), int(112 * k)
bx, by = px - bw / 2, py - int(230 * k) - bh
sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
ds.rounded_rectangle([bx, by + 6 * k, bx + bw, by + bh + 6 * k], radius=int(14 * k), fill=(0, 0, 0, 90))
sh = sh.filter(ImageFilter.GaussianBlur(8 * k)); im.paste(sh, (0, 0), sh)
d = ImageDraw.Draw(im)
d.line([(px, by + bh), (px, py)], fill='white', width=max(2, int(3 * k)))
d.ellipse([px - 9 * k, py - 9 * k, px + 9 * k, py + 9 * k], fill='white', outline=(12, 47, 72), width=max(2, int(3 * k)))
d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=int(14 * k), fill='white')
d.text((px, by + int(56 * k)), t1, font=F1, fill=(12, 47, 72), anchor='ms')
d.text((px, by + int(92 * k)), t2, font=F2, fill=(75, 85, 99), anchor='ms')
im.save(out, quality=88)
print('ok', W, H, round(px), round(py))
