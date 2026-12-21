# Plano de referencia del solar de El Embrujo III: parcela según la mensura catastral; se venden 2,600 m² dentro de ella tras el deslinde.
# Norte arriba. Sin nombres de personas. Uso: python3 plano_embrujo.py salida.jpg
import sys, math, io
import cairocffi as cairo
from PIL import Image

OUT = sys.argv[1]
W, H = 1600, 1000
N = [2150236.79, 2150238.24, 2150245.80, 2150235.71, 2150225.23, 2150223.45, 2150221.16, 2150221.25, 2150215.34, 2150200.27, 2150196.95, 2150196.23, 2150189.18, 2150185.56, 2150173.63, 2150177.53, 2150173.19, 2150200.42, 2150226.74]
E = [324839.12, 324853.46, 324892.13, 324904.92, 324902.26, 324901.81, 324900.79, 324900.07, 324897.63, 324893.79, 324893.15, 324895.25, 324892.80, 324891.71, 324888.90, 324865.28, 324839.79, 324840.11, 324839.99]
PT = [(e - 324839.0, n - 2150173.0) for e, n in zip(E, N)]
XC = 7.5  # franja oeste = porción 1 (calle); no se vende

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
LOT = clip(PT, XC)

# Escala: metros a píxeles, con el solar centrado sobre la banda inferior
S = 8.6
MX, MY = 33.0, 36.0           # centro del dibujo en metros
OX, OY = W / 2 - 40, 410
def px(x, y): return OX + (x - MX) * S, OY - (y - MY) * S

NAVY = (12/255, 47/255, 72/255); BLUE = (20/255, 95/255, 156/255); GRAY = (75/255, 85/255, 99/255)
sf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(sf)
c.set_antialias(cairo.ANTIALIAS_BEST)
def font(w=cairo.FONT_WEIGHT_NORMAL, s=20): c.select_font_face('Inter', cairo.FONT_SLANT_NORMAL, w); c.set_font_size(s)
def text(t, x, y, s=20, col=GRAY, bold=False, anchor='c', rot=0):
    font(cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL, s)
    xb, yb, ew, eh, _, _ = c.text_extents(t); c.save(); c.translate(x, y); c.rotate(rot)
    dx = {'c': -ew / 2 - xb, 'l': 0, 'r': -ew - xb}[anchor]
    c.move_to(dx, eh / 2); c.set_source_rgb(*col); c.show_text(t); c.restore()
def path(P):
    c.new_path(); x, y = px(*P[0]); c.move_to(x, y)
    for p in P[1:]: c.line_to(*px(*p))
    c.close_path()

# Fondo de terreno, con cuadrícula fina de 10 m
c.set_source_rgb(0.953, 0.957, 0.945); c.paint()
c.set_line_width(1); c.set_source_rgba(*NAVY, 0.05)
for k in range(-20, 30):
    x, _ = px(k * 10, 0); c.move_to(x, 0); c.line_to(x, H); c.stroke()
    _, y = px(0, k * 10); c.move_to(0, y); c.line_to(W, y); c.stroke()

# Cañada al norte (curva suave) con su franja verde
cn = [(-80 + i * 4, 75 + 5 * math.sin(i * 0.12) + i * 0.08) for i in range(60)]
def banda(off0, off1):
    P = [(x, y + off0) for x, y in cn] + [(x, y + off1) for x, y in reversed(cn)]; path(P)
banda(-4, 12); c.set_source_rgb(0.86, 0.90, 0.84); c.fill()
banda(1.5, 6.5); c.set_source_rgb(0.70, 0.82, 0.90); c.fill()
# Calles: lateral (porción 1, al oeste) y la del sur
def calle(P):
    path(P); c.set_source_rgb(1, 1, 1); c.fill_preserve(); c.set_source_rgb(0.80, 0.81, 0.82); c.set_line_width(2); c.stroke()
calle([(0.3, -6), (XC, -6), (XC, 70), (0.3, 70)])
calle([(-80, -3.5), (200, 0.8), (200, -7.2), (-80, -11.5)])

# Solares vecinos (sombreado neutro, sin datos)
c.set_source_rgb(0.905, 0.91, 0.90)
path([(-60, -5), (-1.5, -2), (-1.5, 66), (-60, 66)]); c.fill()
path([(70, 4), (200, 6), (200, 64), (68, 64)]); c.fill()

# El solar
path(LOT); c.set_source_rgba(*BLUE, 0.12); c.fill_preserve()
c.set_source_rgb(*NAVY); c.set_line_width(3); c.set_dash([14, 9]); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke(); c.set_dash([])
for p in LOT:
    x, y = px(*p); c.arc(x, y, 5, 0, 2 * math.pi); c.set_source_rgb(1, 1, 1); c.fill_preserve(); c.set_source_rgb(*NAVY); c.set_line_width(2.5); c.stroke()

# Rótulos del entorno
x, y = px(3.9, 34); text('CALLE', x, y, 17, GRAY, True, rot=-math.pi / 2)
x, y = px(60, -4.3); text('CALLE', x, y, 17, GRAY, True, rot=-math.atan2(2.9, 190))
x, y = px(-48, 74.5); text('CAÑADA', x, y, 17, (0.27, 0.42, 0.52), True)

# Área en el centro
cx = sum(p[0] for p in LOT) / len(LOT); cy = sum(p[1] for p in LOT) / len(LOT)
x, y = px(cx - 9, cy + 2)
text('2,600 m²', x, y - 40, 52, NAVY, True)
text('Solar con título', x, y + 20, 24, GRAY)
text('El vendedor hace el deslinde', x, y + 52, 20, GRAY)

# Norte y escala
nx, ny = W - 120, 110
c.move_to(nx, ny - 38); c.line_to(nx + 16, ny + 12); c.line_to(nx, ny + 2); c.line_to(nx - 16, ny + 12); c.close_path(); c.set_source_rgb(*NAVY); c.fill()
text('N', nx, ny + 38, 20, NAVY, True)
x0, y0 = W - 260, 200; L = 20 * S
c.set_source_rgb(*NAVY); c.set_line_width(3); c.move_to(x0, y0); c.line_to(x0 + L, y0); c.stroke()
for t in (0, L): c.move_to(x0 + t, y0 - 7); c.line_to(x0 + t, y0 + 7); c.stroke()
text('20 m', x0 + L / 2, y0 + 24, 17, NAVY, True)

# Banda inferior
band_h = 150
for i in range(band_h):
    c.set_source_rgb(*NAVY); c.rectangle(0, H - band_h + i, W, 1); c.fill()
m = 56
text('El Embrujo III, Santiago', m, H - 92, 42, (1, 1, 1), True, 'l')
text('Parcela según la mensura catastral · Autopista Duarte, km 2', m, H - 46, 24, (0.84, 0.89, 0.93), anchor='l')
text('RD$20,000 el m²', W - m, H - 92, 40, (1, 1, 1), True, 'r')
text('RD$52,000,000', W - m, H - 46, 24, (0.84, 0.89, 0.93), anchor='r')

buf = io.BytesIO(); sf.write_to_png(buf); buf.seek(0)
Image.open(buf).convert('RGB').save(OUT, quality=90)
print('ok', OUT)
