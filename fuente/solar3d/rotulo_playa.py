# Rótulo del solar de Punta Rucia (misma cámara que playa.py).
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

src, out = sys.argv[1], sys.argv[2]
CX, CY = 1.8, 4.8  # centroide del polígono del solar
im = Image.open(src).convert('RGB'); W, H = im.size
F = '/usr/share/fonts/opentype/inter/'
f = lambda n, s: ImageFont.truetype(F + n, s)
k = W / 1600

# Proyección del centro del solar (misma cámara que escena.py)
cam = np.array([78.0, -108.0, 52.0]); tgt = np.array([2.0, 30.0, 0.0])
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
d.text((m, H - int(96 * k)), 'Punta Rucia, Puerto Plata', font=f('Inter-SemiBold.otf', int(44 * k)), fill='white', anchor='ls')
d.text((m, H - int(52 * k)), 'Ilustración de referencia · No es una foto del solar', font=f('Inter-Regular.otf', int(26 * k)), fill=(214, 226, 236), anchor='ls')
d.text((W - m, H - int(96 * k)), 'US$175 el m²', font=f('Inter-SemiBold.otf', int(40 * k)), fill='white', anchor='rs')
d.text((W - m, H - int(52 * k)), 'Se vende completo', font=f('Inter-Regular.otf', int(26 * k)), fill=(214, 226, 236), anchor='rs')

# Etiqueta del solar con su línea al centro del terreno
t1, t2 = '5,681.26 m²', 'Frente a Punta Rucia Lodge'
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
