# Portada del terreno de El Choco, Sosúa: la forma exacta del plano georreferenciado (determinación de área),
# con el frente a la carretera resaltado. Norte arriba. Sin nombres de personas ni coordenadas.
# Uso: python3 plano_choco.py salida.jpg
import sys, math, io
import cairocffi as cairo
from PIL import Image

OUT = sys.argv[1]
W, H = 1600, 1000
X = [346241.46, 346319.27, 346279.94, 346240.18, 346191.16, 346156.80, 346108.82, 346062.22, 346017.37, 345979.46, 345947.42, 345915.66, 345884.59, 345857.36, 345809.75, 345766.98, 345708.66, 345646.45, 345586.90, 345568.04, 345596.04, 345655.57, 345776.21, 345884.31, 345967.33, 346071.86, 346182.58]
Y = [2183141.32, 2182402.36, 2182399.68, 2182396.76, 2182391.64, 2182387.84, 2182384.67, 2182384.73, 2182384.02, 2182382.32, 2182380.18, 2182379.83, 2182377.92, 2182377.10, 2182375.52, 2182374.08, 2182375.78, 2182486.62, 2182549.19, 2182682.60, 2182750.83, 2182827.87, 2182933.50, 2182982.00, 2183009.93, 2183040.99, 2183117.20]
P = [(x - 345568.0, y - 2182374.0) for x, y in zip(X, Y)]
FRENTE = P[16:] + [P[0]]          # estaciones 17 a 27 y vuelta a la 1: lindero con la carretera

S = 0.95                            # píxeles por metro
OX, OY = 1080, 845                  # origen local (esquina suroeste) en pantalla
def px(x, y): return OX + (x - 380) * S, OY - y * S

NAVY = (12/255, 47/255, 72/255); DEEP = (7/255, 30/255, 47/255); BLUE = (20/255, 95/255, 156/255)
SKY = (156/255, 195/255, 227/255); WHITE = (1, 1, 1); MUTE = (0.70, 0.78, 0.85)
sf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(sf)

def font(bold=False, s=20):
    c.select_font_face('Inter', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); c.set_font_size(s)
def text(t, x, y, s=20, col=WHITE, bold=False, anchor='l', rot=0, alpha=1):
    font(bold, s); xb, yb, ew, eh, _, _ = c.text_extents(t)
    c.save(); c.translate(x, y); c.rotate(rot)
    dx = {'c': -ew / 2 - xb, 'l': -xb, 'r': -ew - xb}[anchor]
    c.move_to(dx, 0); c.set_source_rgba(*col, alpha); c.show_text(t); c.restore()
def path(L, close=True):
    c.new_path(); c.move_to(*px(*L[0]))
    for q in L[1:]: c.line_to(*px(*q))
    if close: c.close_path()

# Fondo: degradado azul marino y cuadrícula de 100 m
g = cairo.LinearGradient(0, 0, W, H); g.add_color_stop_rgb(0, *NAVY); g.add_color_stop_rgb(1, *DEEP)
c.set_source(g); c.paint()
c.set_line_width(1)
for k in range(-10, 20):
    x, _ = px(k * 100, 0); c.move_to(x, 0); c.line_to(x, H); c.set_source_rgba(1, 1, 1, 0.045); c.stroke()
    _, y = px(0, k * 100); c.move_to(0, y); c.line_to(W, y); c.stroke()

# Carretera: banda paralela al frente, por fuera del terreno
def offset(L, d):
    out = []
    for i in range(len(L)):
        a = L[max(i - 1, 0)]; b = L[min(i + 1, len(L) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy)
        out.append((L[i][0] - dy / n * d, L[i][1] + dx / n * d))
    return out
ext = [(P[16][0] - 40, P[16][1] - 120)] + FRENTE + [(P[0][0] + 120, P[0][1] + 45)]
road = offset(ext, 22)
path(road, False); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
c.set_source_rgba(1, 1, 1, 0.16); c.set_line_width(20); c.stroke()
path(road, False); c.set_source_rgba(1, 1, 1, 0.45); c.set_line_width(2); c.set_dash([10, 10]); c.stroke(); c.set_dash([])

# El terreno: brillo exterior, relleno y borde
for w, a in ((26, 0.05), (16, 0.08), (9, 0.12)):
    path(P); c.set_source_rgba(*SKY, a); c.set_line_width(w); c.stroke()
path(P)
lg = cairo.LinearGradient(*px(0, 760), *px(750, 0)); lg.add_color_stop_rgba(0, *BLUE, 0.55); lg.add_color_stop_rgba(1, *BLUE, 0.25)
c.set_source(lg); c.fill_preserve(); c.set_source_rgb(*WHITE); c.set_line_width(3); c.stroke()
# Frente a la carretera resaltado
path(FRENTE, False); c.set_source_rgb(*SKY); c.set_line_width(7); c.stroke()
for q in P:
    x, y = px(*q); c.arc(x, y, 3.2, 0, 2 * math.pi); c.set_source_rgb(*WHITE); c.fill()

# Medidas
x, y = px(*P[0]); x2, y2 = px(*P[1])
text('743 m', (x + x2) / 2 + 22, (y + y2) / 2, 22, WHITE, True, 'l')
x, y = px(*P[8]); text('612 m', x, y + 38, 22, WHITE, True, 'c')
x, y = px(*P[21]); text('Carretera El Choco', x - 40, y - 46, 22, SKY, True, 'c', rot=-math.radians(38))
x, y = px(340, 380); text('650 tareas', x, y, 58, WHITE, True, 'c'); text('408,763.20 m²', x, y + 44, 26, MUTE, False, 'c')

# Norte
nx, ny = 1500, 80
c.move_to(nx, ny - 30); c.line_to(nx + 13, ny + 10); c.line_to(nx, ny + 2); c.line_to(nx - 13, ny + 10); c.close_path(); c.set_source_rgb(*WHITE); c.fill()
text('N', nx, ny + 38, 18, WHITE, True, 'c')

# Texto de la izquierda
m = 64
text('SOSÚA · PUERTO PLATA', m, 120, 20, SKY, True)
text('650 tareas', m, 205, 76, WHITE, True)
text('en El Choco', m, 280, 76, WHITE, True)
c.set_source_rgb(*BLUE); c.rectangle(m, 318, 72, 5); c.fill()
items = [('1.2 km', 'de frente a la carretera'), ('Con título', 'plano georreferenciado'), ('Entre Sosúa', 'y Cabarete')]
y = 390
for a, b in items:
    text(a, m, y, 34, WHITE, True); text(b, m, y + 34, 22, MUTE); y += 98
text('RD$75,000 la tarea', m, 760, 40, WHITE, True)
text('RD$48,750,000 en total', m, 800, 24, MUTE)
text('Plano según la determinación de área georreferenciada', m, H - 48, 18, MUTE, alpha=0.9)
text('soydueno.com', W - 56, H - 48, 20, WHITE, True, 'r')

buf = io.BytesIO(); sf.write_to_png(buf); buf.seek(0)
Image.open(buf).convert('RGB').save(OUT, quality=92)
print('ok', OUT)
