# Arma el reel de Golden Tower: presentadora (Google) + imágenes reales del proyecto + textos de Soy Dueño.
import subprocess, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = '/tmp/reel'; RBF = '/home/claude/soydueno/public/img/rbf'
FT = '/home/claude/soydueno/redes/plantilla/fuentes/'
W, H = 1080, 1920
NAVY = (12, 47, 72); BLUE = (20, 95, 156); SKY = (156, 195, 227)
f = lambda n, s: ImageFont.truetype(FT + n, s)

def capa(nombre, dibujar):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); dibujar(im, d); im.save(f'{D}/{nombre}.png')

def pastilla(d, x, y, t, F, bg=(255, 255, 255, 235), fg=NAVY, pad=(34, 18), anchor='c'):
    b = d.textbbox((0, 0), t, font=F); w, h = b[2] - b[0], b[3] - b[1]
    x0 = x - (w / 2 + pad[0]) if anchor == 'c' else x
    d.rounded_rectangle([x0, y, x0 + w + 2 * pad[0], y + h + 2 * pad[1]], radius=18, fill=bg)
    d.text((x0 + pad[0] - b[0], y + pad[1] - b[1]), t, font=F, fill=fg)

def sub(d, t, y=1390):
    # Subtítulo grande, blanco con contorno, estilo reel
    F = f('Inter-Bold.otf', 62)
    lineas, l = [], ''
    for p in t.split():
        if d.textlength(l + ' ' + p, font=F) > 900 and l: lineas.append(l); l = p
        else: l = (l + ' ' + p).strip()
    lineas.append(l)
    for i, s in enumerate(lineas):
        d.text((W / 2, y + i * 78), s, font=F, fill='white', anchor='mm', stroke_width=7, stroke_fill=(0, 0, 0, 200))

def marca_digital(d):
    d.text((W / 2, 1868), 'Presentadora digital', font=f('Inter-Medium.otf', 26), fill=(255, 255, 255, 190), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, 120))

logo = Image.open(f'{D}/logo.png').convert('RGBA'); logo = logo.resize((380, int(380 * logo.height / logo.width)))
def cabecera(im, d):
    g = Image.new('RGBA', (W, 260)); gd = ImageDraw.Draw(g)
    for y in range(260): gd.line([(0, y), (W, y)], fill=(*NAVY, int(200 * (1 - y / 260) ** 1.3)))
    im.alpha_composite(g, (0, 0)); im.alpha_composite(logo, (int(W / 2 - logo.width / 2), 70))

# Tramo 1 (0–8 s): gancho
capa('t1a', lambda im, d: (cabecera(im, d), pastilla(d, W / 2, 300, 'Golden Tower · Villa María, Santiago', f('Inter-SemiBold.otf', 40)),
                           sub(d, '¿Usted sabía que en Villa María hay una torre lista para mudarse…'), marca_digital(d)))
capa('t1b', lambda im, d: (cabecera(im, d), pastilla(d, W / 2, 300, 'Golden Tower · Villa María, Santiago', f('Inter-SemiBold.otf', 40)),
                           pastilla(d, W / 2, 1250, 'Desde US$235,000', f('Inter-Bold.otf', 86), bg=(*BLUE, 245), fg=(255, 255, 255), pad=(46, 26)),
                           marca_digital(d)))
# Tramo 2 (8–16 s): lo bueno, sobre imágenes reales
capa('t2a', lambda im, d: (cabecera(im, d), sub(d, 'Tres habitaciones, dos baños y medio y dos parqueos.'), marca_digital(d)))
def t2b(im, d):
    cabecera(im, d)
    y = 1180
    for t in ('3 habitaciones', '2.5 baños', '2 parqueos'):
        pastilla(d, W / 2, y, t, f('Inter-Bold.otf', 56)); y += 120
    d.text((W / 2, 1840), 'Imágenes reales del proyecto', font=f('Inter-Medium.otf', 28), fill=(255, 255, 255, 220), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, 140))
capa('t2b', t2b)
def t2c(im, d):
    cabecera(im, d)
    pastilla(d, W / 2, 1300, 'Lista para entregar', f('Inter-Bold.otf', 72), bg=(*BLUE, 245), fg=(255, 255, 255), pad=(46, 24))
    d.text((W / 2, 1840), 'Imágenes reales del proyecto', font=f('Inter-Medium.otf', 28), fill=(255, 255, 255, 220), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, 140))
capa('t2c', t2c)
# Tramo 3 (16–24 s): cierre
capa('t3a', lambda im, d: (cabecera(im, d), sub(d, 'Vea todas las fotos y calcule su cuota en soydueno.com.'), marca_digital(d)))
def fin(im, d):
    im.alpha_composite(Image.new('RGBA', (W, H), (*NAVY, 238)))
    big = Image.open(f'{D}/logo.png').convert('RGBA'); big = big.resize((720, int(720 * big.height / big.width)))
    im.alpha_composite(big, (int(W / 2 - big.width / 2), 560))
    d.text((W / 2, 1060), 'Golden Tower · Desde US$235,000', font=f('Inter-Bold.otf', 52), fill='white', anchor='mm')
    pastilla(d, W / 2, 1180, 'soydueno.com', f('Inter-Bold.otf', 60))
    d.text((W / 2, 1390), 'WhatsApp 809-857-6995', font=f('Inter-SemiBold.otf', 48), fill='white', anchor='mm')
capa('fin', fin)

# Imágenes reales: 5 tomas de 1.2 s con acercamiento lento (1080x1920)
fotos = [4, 6, 7, 10, 11]
for i, n in enumerate(fotos):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-t', '1.25', '-i', f'{RBF}/{n}.jpg', '-vf',
                    f"scale=1200:-2,crop=1200:2133,zoompan=z='min(1.0+0.0018*on,1.08)':d=38:s={W}x{H}:fps=30,format=yuv420p",
                    '-frames:v', '37', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', f'{D}/f{i}.mp4'], check=True)
open(f'{D}/fotos.txt', 'w').write(''.join(f"file 'f{i}.mp4'\n" for i in range(len(fotos))))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{D}/fotos.txt', '-c', 'copy', f'{D}/fotos.mp4'], check=True)

V = lambda n: f'{D}/{n}'
cmd = ['ffmpeg', '-v', 'error', '-y',
       '-i', V('sd-gt-a2.mp4'), '-i', V('sd-gt-b.mp4'), '-i', V('sd-gt-c.mp4'), '-i', V('fotos.mp4')]
for p in ('t1a', 't1b', 't2a', 't2b', 't2c', 't3a', 'fin'): cmd += ['-i', V(p + '.png')]
fc = (
    "[0:v]fps=30,scale=1080:1920,setsar=1,trim=0:8,setpts=PTS-STARTPTS[a];"
    "[1:v]fps=30,scale=1080:1920,setsar=1,trim=0:2.2,setpts=PTS-STARTPTS[b1];"
    "[3:v]fps=30,scale=1080:1920,setsar=1,trim=0:5.8,setpts=PTS-STARTPTS[b2];"
    "[2:v]fps=30,scale=1080:1920,setsar=1,trim=0:8,setpts=PTS-STARTPTS[c];"
    "[a][b1][b2][c]concat=n=4:v=1:a=0[v0];"
    "[v0][4:v]overlay=enable='between(t,0,4.2)'[v1];[v1][5:v]overlay=enable='between(t,4.2,8)'[v2];"
    "[v2][6:v]overlay=enable='between(t,8,10.2)'[v3];[v3][7:v]overlay=enable='between(t,10.2,13.4)'[v4];"
    "[v4][8:v]overlay=enable='between(t,13.4,16)'[v5];[v5][9:v]overlay=enable='between(t,16,21)'[v6];"
    "[v6][10:v]overlay=enable='gte(t,21)'[v];"
    "[0:a]atrim=0:8,asetpts=PTS-STARTPTS[x];[1:a]atrim=0:8,asetpts=PTS-STARTPTS[y];[2:a]atrim=0:8,asetpts=PTS-STARTPTS[z];"
    "[x][y][z]concat=n=3:v=0:a=1,loudnorm=I=-14:TP=-1.5[au]")
cmd += ['-filter_complex', fc, '-map', '[v]', '-map', '[au]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', f'{D}/Golden Tower reel.mp4']
subprocess.run(cmd, check=True)
print('ok')
