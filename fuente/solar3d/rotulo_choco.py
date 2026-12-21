# Rótulos sobre la vista satelital de El Choco (imagen Sentinel-2 cloudless de EOX y relieve de terreno abierto).
# Uso: python3 rotulo_choco.py portada.jpg salida.jpg  |  python3 rotulo_choco.py --cerca cerca.jpg salida.jpg
#      python3 rotulo_choco.py --video salida.png   (banda transparente para el video de 1280 × 720)
import sys, io, math
import cairocffi as cairo
from PIL import Image

NAVY = (12/255, 47/255, 72/255); SKY = (156/255, 195/255, 227/255); WHITE = (1, 1, 1)
FUENTE = 'Imagen satelital: Sentinel-2 cloudless 2016, EOX (datos Copernicus) · Relieve: Terrain Tiles'

def lienzo(src=None, size=None):
    if src:
        im = Image.open(src).convert('RGBA'); W, H = im.size
        b = io.BytesIO(); im.save(b, 'PNG'); b.seek(0); sf = cairo.ImageSurface.create_from_png(b)
    else:
        W, H = size; sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    return sf, cairo.Context(sf), W, H

def texto(c, t, x, y, s, col=WHITE, bold=False, anchor='l', alpha=1, sombra=True):
    c.select_font_face('Inter', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); c.set_font_size(s)
    xb, yb, ew, eh, _, _ = c.text_extents(t)
    dx = {'c': -ew / 2 - xb, 'l': -xb, 'r': -ew - xb}[anchor]
    if sombra:
        c.move_to(x + dx + 1.5, y + 2); c.set_source_rgba(0, 0, 0, 0.55 * alpha); c.show_text(t)
    c.move_to(x + dx, y); c.set_source_rgba(*col, alpha); c.show_text(t)
    return ew

def banda(c, W, H, h, a=0.88):
    g = cairo.LinearGradient(0, H - h, 0, H); g.add_color_stop_rgba(0, *NAVY, 0); g.add_color_stop_rgba(0.45, *NAVY, a * 0.8); g.add_color_stop_rgba(1, *NAVY, a)
    c.rectangle(0, H - h, W, h); c.set_source(g); c.fill()

def etiqueta(c, x, y, t1, t2, alto=170):
    # Tarjeta blanca con línea al punto
    c.select_font_face('Inter', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(40); w1 = c.text_extents(t1)[2]
    c.select_font_face('Inter', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); c.set_font_size(22); w2 = c.text_extents(t2)[2]
    bw, bh = max(w1, w2) + 56, 100; bx, by = x - bw / 2, y - alto - bh
    c.set_source_rgba(0, 0, 0, 0.25); c.rectangle(bx + 4, by + 6, bw, bh); c.fill()
    c.set_source_rgb(*WHITE); c.set_line_width(3); c.move_to(x, by + bh); c.line_to(x, y - 8); c.stroke()
    c.arc(x, y, 8, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill_preserve(); c.set_source_rgb(*NAVY); c.set_line_width(3); c.stroke()
    r = 14
    c.new_path(); c.arc(bx + bw - r, by + r, r, -math.pi / 2, 0); c.arc(bx + bw - r, by + bh - r, r, 0, math.pi / 2)
    c.arc(bx + r, by + bh - r, r, math.pi / 2, math.pi); c.arc(bx + r, by + r, r, math.pi, 3 * math.pi / 2); c.close_path()
    c.set_source_rgb(*WHITE); c.fill()
    texto(c, t1, x, by + 50, 40, NAVY, True, 'c', sombra=False)
    texto(c, t2, x, by + 82, 22, (75/255, 85/255, 99/255), False, 'c', sombra=False)

def guarda(sf, out):
    b = io.BytesIO(); sf.write_to_png(b); b.seek(0)
    im = Image.open(b)
    if out.endswith('.png'): im.save(out)
    else: im.convert('RGB').save(out, quality=90)
    print('ok', out)

if sys.argv[1] == '--video':
    sf, c, W, H = lienzo(size=(1280, 720))
    banda(c, W, H, 150)
    texto(c, '650 tareas en El Choco, Sosúa', 44, H - 70, 36, WHITE, True)
    texto(c, '1.2 km de frente a la carretera · Entre Sosúa y Cabarete · RD$75,000 la tarea', 44, H - 34, 20, SKY)
    texto(c, FUENTE, W - 20, 26, 12, WHITE, anchor='r', alpha=0.8)
    guarda(sf, sys.argv[2])
elif sys.argv[1] == '--cerca':
    sf, c, W, H = lienzo(sys.argv[2])
    etiqueta(c, 809, 515, '650 tareas', 'Relieve real del terreno', 150)
    banda(c, W, H, 200)
    texto(c, 'El Choco, Sosúa · Vista desde el norte', 56, H - 92, 42, WHITE, True)
    texto(c, 'Contorno según el plano georreferenciado', 56, H - 50, 24, SKY)
    texto(c, FUENTE, W - 24, 34, 15, WHITE, anchor='r', alpha=0.85)
    guarda(sf, sys.argv[3])
else:
    sf, c, W, H = lienzo(sys.argv[1])
    texto(c, 'Océano Atlántico', W / 2, 90, 30, WHITE, True, 'c', alpha=0.9)
    texto(c, 'Sosúa', 293, 425, 30, WHITE, True, 'c'); texto(c, 'Cabarete', 1438 - 40, 487, 30, WHITE, True, 'c')
    etiqueta(c, 774, 607, '650 tareas', 'Entre Sosúa y Cabarete', 150)
    banda(c, W, H, 220)
    texto(c, 'El Choco, Sosúa', 56, H - 92, 44, WHITE, True)
    texto(c, '1.2 km de frente a la carretera El Choco · Con título', 56, H - 50, 24, SKY)
    texto(c, 'RD$75,000 la tarea', W - 56, H - 92, 40, WHITE, True, 'r')
    texto(c, 'RD$48,750,000', W - 56, H - 50, 24, SKY, anchor='r')
    texto(c, FUENTE, W - 24, 34, 15, WHITE, anchor='r', alpha=0.85)
    guarda(sf, sys.argv[2])
