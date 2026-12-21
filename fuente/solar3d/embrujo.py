# Ilustración 3D de referencia: solar de 3,203.37 m² en El Embrujo III, Santiago, con la forma del plano de mensura.
import bpy, math, random, sys, bmesh
from mathutils import Vector, Euler

W, H, SPP, OUT = int(sys.argv[-4]), int(sys.argv[-3]), int(sys.argv[-2]), sys.argv[-1]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, color, rough=0.8, spec=0.3, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
    return m

def tex_mat(name, c1, c2, scale=0.4, fine=8.0, rough=0.9, bump=0.25, c3=None, patch=None):
    """Color que varía con ruido (pasto, tierra, asfalto) y relieve fino."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.2
    tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 6
    L.new(tc.outputs['Object'], n1.inputs['Vector'])
    r1 = N.new('ShaderNodeValToRGB'); r1.color_ramp.elements[0].color = (*c1, 1); r1.color_ramp.elements[1].color = (*c2, 1)
    r1.color_ramp.elements[0].position = 0.35; r1.color_ramp.elements[1].position = 0.65
    L.new(n1.outputs['Fac'], r1.inputs['Fac'])
    col = r1.outputs['Color']
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = fine; n2.inputs['Detail'].default_value = 10
    L.new(tc.outputs['Object'], n2.inputs['Vector'])
    if c3 is not None:  # manchas (tierra, sombras)
        n3 = N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = patch or 0.15; n3.inputs['Detail'].default_value = 4
        L.new(tc.outputs['Object'], n3.inputs['Vector'])
        r3 = N.new('ShaderNodeValToRGB'); r3.color_ramp.elements[0].position = 0.62; r3.color_ramp.elements[1].position = 0.72
        L.new(n3.outputs['Fac'], r3.inputs['Fac'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        L.new(r3.outputs['Color'], mx.inputs['Factor']); L.new(col, mx.inputs[6]); mx.inputs[7].default_value = (*c3, 1)
        col = mx.outputs[2]
    # variación fina de brillo
    mf = N.new('ShaderNodeMix'); mf.data_type = 'RGBA'; mf.blend_type = 'MULTIPLY'; mf.inputs['Factor'].default_value = 0.35
    L.new(col, mf.inputs[6]); L.new(n2.outputs['Color'], mf.inputs[7])
    L.new(mf.outputs[2], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
    L.new(n2.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

GRASS = tex_mat('pasto', (0.13, 0.21, 0.045), (0.27, 0.31, 0.08), 0.45, 55, bump=0.9, c3=(0.36, 0.27, 0.15), patch=0.22)
LAWN = tex_mat('grama', (0.07, 0.16, 0.04), (0.12, 0.21, 0.06), 0.5, 40)
FIELD = tex_mat('campo', (0.11, 0.19, 0.05), (0.22, 0.26, 0.10), 0.06, 12, c3=(0.36, 0.32, 0.18), patch=0.05)
ASPH = tex_mat('asfalto', (0.045, 0.045, 0.05), (0.09, 0.09, 0.095), 0.8, 60, rough=0.85, bump=0.1)
CONC = tex_mat('concreto', (0.62, 0.61, 0.58), (0.72, 0.71, 0.68), 1.0, 30, rough=0.8, bump=0.05)
CURB = mat('cuneta', (0.78, 0.77, 0.74), 0.7)
WALLW = tex_mat('pared_blanca', (0.80, 0.79, 0.76), (0.87, 0.86, 0.83), 0.8, 20, rough=0.8, bump=0.05)
WALLC = tex_mat('pared_crema', (0.74, 0.66, 0.52), (0.81, 0.73, 0.59), 0.8, 20, rough=0.8, bump=0.05)
WALLG = tex_mat('pared_gris', (0.50, 0.51, 0.52), (0.58, 0.59, 0.60), 0.8, 20, rough=0.8, bump=0.05)
ROOF = tex_mat('techo', (0.40, 0.40, 0.39), (0.55, 0.54, 0.52), 0.6, 15, rough=0.9, bump=0.1)
TILE = tex_mat('teja', (0.36, 0.15, 0.09), (0.46, 0.22, 0.13), 1.5, 30, rough=0.7, bump=0.2)
GLASS = mat('vidrio', (0.05, 0.08, 0.11), 0.08, 0.6)
FRAME = mat('marco', (0.12, 0.12, 0.12), 0.5)
WOOD = mat('madera', (0.35, 0.22, 0.12), 0.8)
TRUNK = mat('tronco', (0.25, 0.19, 0.14), 0.9)
LEAF = tex_mat('hojas', (0.035, 0.10, 0.025), (0.09, 0.18, 0.04), 2.0, 45, rough=0.75, bump=1.0)
PALM = tex_mat('palma', (0.08, 0.22, 0.05), (0.16, 0.30, 0.07), 1.5, 20, rough=0.6, bump=0.3)
STAKE = mat('estaca', (0.55, 0.40, 0.24), 0.8)
RED = mat('mojon', (0.70, 0.08, 0.05), 0.6)
STRING = mat('hilo', (0.95, 0.95, 0.95), 0.5)
FLAG = mat('cinta', (0.95, 0.35, 0.03), 0.6)
GATE = mat('reja', (0.08, 0.08, 0.08), 0.4, metal=0.8)
TANK = mat('tinaco', (0.03, 0.03, 0.03), 0.45)
AC = mat('aire', (0.82, 0.82, 0.80), 0.5)
CARM = [mat('carro1', (0.75, 0.75, 0.76), 0.25, 0.6, 0.6), mat('carro2', (0.05, 0.05, 0.06), 0.25, 0.6, 0.6), mat('carro3', (0.45, 0.06, 0.05), 0.25, 0.6, 0.6)]
HILL = tex_mat('lomas', (0.22, 0.30, 0.26), (0.30, 0.37, 0.34), 0.01, 0.2, bump=0.0)

def box(name, loc, size, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object; o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bevel; bv.segments = 2
    o.data.materials.append(m); return o

def plane(name, x0, y0, x1, y1, z, m):
    bpy.ops.mesh.primitive_plane_add(location=((x0 + x1) / 2, (y0 + y1) / 2, z))
    o = bpy.context.object; o.name = name; o.scale = ((x1 - x0) / 2, (y1 - y0) / 2, 1)
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); return o

def cyl(name, a, b, r, m, verts=10):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.object; o.name = name
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    o.data.materials.append(m); return o


# ---------- El solar según el plano de mensura (coordenadas locales, metros: x = Este, y = Norte) ----------
N=[2150236.79,2150238.24,2150245.80,2150235.71,2150225.23,2150223.45,2150221.16,2150221.25,2150215.34,2150200.27,2150196.95,2150196.23,2150189.18,2150185.56,2150173.63,2150177.53,2150173.19,2150200.42,2150226.74]
E=[324839.12,324853.46,324892.13,324904.92,324902.26,324901.81,324900.79,324900.07,324897.63,324893.79,324893.15,324895.25,324892.80,324891.71,324888.90,324865.28,324839.79,324840.11,324839.99]
PT=[(e-324839.0, n-2150173.0) for e, n in zip(E, N)]
XC = 7.5  # la porción 1 (calle) ocupa la franja oeste; se vende lo que queda al este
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
CX = sum(p[0] for p in LOT) / len(LOT); CY = sum(p[1] for p in LOT) / len(LOT)

def poly(name, P, z, m):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z)) for x, y in P]; f = bm.faces.new(vs)
    bmesh.ops.triangulate(bm, faces=[f])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

DIRT = tex_mat('tierra', (0.42, 0.33, 0.22), (0.55, 0.45, 0.32), 0.3, 40, bump=0.3, c3=(0.33, 0.30, 0.17), patch=0.2)
WATER = mat('agua', (0.03, 0.07, 0.07), 0.05, 0.6)
plane('campo', -500, -500, 500, 500, -0.02, FIELD)
sol = poly('solar', LOT, 0.01, GRASS)
# calle lateral (porción 1) y calle del fondo sur, de tierra compactada
poly('calle_oeste', [(0.3, -2), (XC, -2), (XC, 64), (0.3, 64)], 0.02, DIRT)
poly('calle_sur', [(-40, -9), (95, 4), (95, -3), (-40, -16)], 0.015, DIRT)
# cañada al norte, con orilla de tierra
cn = [(-60 + i * 5, 70 + 7 * math.sin(i * 0.25) + i * 0.15) for i in range(40)]
poly('orilla', cn + [(x, y + 9) for x, y in reversed(cn)], 0.012, DIRT)
poly('cañada', [(x, y + 2) for x, y in cn] + [(x, y + 7) for x, y in reversed(cn)], 0.02, WATER)

# linderos: mojones en cada esquina y cinta por el perímetro
for i, (x, y) in enumerate(LOT):
    box(f'mojon{i}', (x, y, 0.15), (0.3, 0.3, 0.3), RED, 0.02)
    box(f'estaca{i}', (x, y, 0.6), (0.08, 0.08, 1.2), STAKE)
    box(f'cinta{i}', (x, y, 1.12), (0.1, 0.02, 0.16), FLAG)
for i in range(len(LOT)):
    (x0, y0), (x1, y1) = LOT[i - 1], LOT[i]
    cyl(f'hilo{i}', (x0, y0, 0.45), (x1, y1, 0.45), 0.04, STRING, 6)

def window(x, y, z, w, h, face):  # face: dirección de la fachada ('-y', '+y', '-x', '+x')
    d = 0.06
    if face in ('-y', '+y'):
        s = -1 if face == '-y' else 1
        box('marco', (x, y + s * d / 2, z), (w + 0.12, d, h + 0.12), FRAME)
        box('vidrio', (x, y + s * d, z), (w, d, h), GLASS)
    else:
        s = -1 if face == '-x' else 1
        box('marco', (x + s * d / 2, y, z), (d, w + 0.12, h + 0.12), FRAME)
        box('vidrio', (x + s * d, y, z), (d, w, h), GLASS)

def house(cx, cy, w, d, floors, wall, face='-y', tile=False):
    h = 3.1 * floors
    box('casa', (cx, cy, h / 2), (w, d, h), wall, 0.03)
    # losa y pretil
    box('losa', (cx, cy, h + 0.12), (w + 0.5, d + 0.5, 0.24), ROOF)
    if tile:
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=max(w, d) * 0.78, depth=2.2, location=(cx, cy, h + 1.3))
        o = bpy.context.object; o.rotation_euler = (0, 0, math.pi / 4); o.scale = (w / max(w, d), d / max(w, d), 1)
        o.data.materials.append(TILE)
    else:
        box('pretil', (cx, cy, h + 0.55), (w + 0.5, d + 0.5, 0.6), wall)
        box('techo', (cx, cy, h + 0.6), (w + 0.2, d + 0.2, 0.62), ROOF)
        for k in range(random.randint(1, 2)):
            tx, ty = cx + random.uniform(-w / 3, w / 3), cy + random.uniform(-d / 3, d / 3)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.55, depth=1.25, location=(tx, ty, h + 0.92 + 0.62))
            bpy.context.object.data.materials.append(TANK); bpy.ops.object.shade_smooth()
        box('aire', (cx + w / 2 - 0.9, cy + random.uniform(-d / 3, d / 3), h + 1.2), (0.9, 0.4, 0.65), AC)
    s = -1 if face == '-y' else 1
    fy = cy + s * d / 2
    for f in range(floors):
        z = 1.55 + f * 3.1
        n = max(2, int(w // 3.2))
        for k in range(n):
            x = cx - w / 2 + (k + 0.5) * w / n
            if f == 0 and k == 0:
                box('puerta', (x, fy + s * 0.04, 1.1), (1.0, 0.08, 2.2), WOOD)
            else:
                window(x, fy, z, 1.4 if f else 1.6, 1.4 if f else 1.6, face)
    # ventanas laterales
    for f in range(floors):
        for k in (-0.25, 0.25):
            window(cx + w / 2, cy + k * d, 1.55 + f * 3.1, 1.2, 1.2, '+x')
            window(cx - w / 2, cy + k * d, 1.55 + f * 3.1, 1.2, 1.2, '-x')
    # marquesina del parqueo
    px = cx + w / 2 - 2.2
    box('marquesina', (px, fy + s * 2.6, 2.7), (4.0, 5.2, 0.18), ROOF)
    for dx in (-1.8, 1.8):
        box('columna', (px + dx, fy + s * 5.0, 1.35), (0.2, 0.2, 2.7), wall)
    plane('marquesina_piso', px - 2.0, min(fy, fy + s * 5.2), px + 2.0, max(fy, fy + s * 5.2), 0.03, CONC)

def lot_wall(x0, y0, x1, y1, wall, open_front=True, gate=True):
    t, hgt = 0.2, 1.8
    box('muro', (x0, (y0 + y1) / 2, hgt / 2), (t, y1 - y0, hgt), wall)
    box('muro', (x1, (y0 + y1) / 2, hgt / 2), (t, y1 - y0, hgt), wall)
    box('muro', ((x0 + x1) / 2, y1, hgt / 2), (x1 - x0, t, hgt), wall)
    if not open_front:
        g = 4.0 if gate else 0
        a = (x1 - x0 - g) / 2
        box('muro', (x0 + a / 2, y0, 0.6), (a, t, 1.2), wall)
        box('muro', (x1 - a / 2, y0, 0.6), (a, t, 1.2), wall)
        for k in range(int((x1 - x0) / 0.25)):
            xx = x0 + 0.12 + k * 0.25
            if abs(xx - (x0 + x1) / 2) > g / 2:
                box('barrote', (xx, y0, 1.55), (0.03, 0.03, 0.7), GATE)
        if gate:
            box('portón', ((x0 + x1) / 2, y0, 0.9), (g, 0.05, 1.8), GATE)

LEAFT = bpy.data.textures.new('follaje', 'CLOUDS'); LEAFT.noise_scale = 0.28; LEAFT.noise_depth = 2
def tree(x, y, h=None, r=None):
    h = h or random.uniform(4.5, 7.5); r = r or random.uniform(2.0, 3.2)
    cyl('tronco', (x, y, 0), (x, y, h * 0.55), 0.18, TRUNK)
    for k in range(random.randint(6, 9)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r * random.uniform(0.4, 0.65),
            location=(x + random.uniform(-r, r) * 0.55, y + random.uniform(-r, r) * 0.55, h * random.uniform(0.6, 0.9)))
        o = bpy.context.object
        dm = o.modifiers.new('d', 'DISPLACE'); dm.texture = LEAFT; dm.texture_coords = 'GLOBAL'; dm.strength = 0.75
        o.data.materials.append(LEAF)

def palm(x, y, h=None):
    h = h or random.uniform(6, 9)
    lean = Vector((random.uniform(-0.6, 0.6), random.uniform(-0.6, 0.6), 0))
    top = Vector((x, y, h)) + lean
    cyl('palma_tronco', (x, y, 0), top, 0.17, TRUNK, 8)
    for k in range(11):
        ang = k * 2 * math.pi / 11 + random.uniform(-0.15, 0.15)
        bm = bmesh.new(); L = random.uniform(2.6, 3.4); n = 8
        for i in range(n + 1):
            t = i / n; wdt = 0.45 * math.sin(math.pi * min(t * 1.1, 1)) + 0.05
            px = t * L; pz = 0.9 * t - 2.3 * t * t
            bm.verts.new((px, -wdt, pz)); bm.verts.new((px, wdt, pz))
        bm.verts.ensure_lookup_table()
        for i in range(n):
            bm.faces.new((bm.verts[2 * i], bm.verts[2 * i + 2], bm.verts[2 * i + 3], bm.verts[2 * i + 1]))
        me = bpy.data.meshes.new('fronda'); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('fronda', me); bpy.context.collection.objects.link(o)
        o.location = top; o.rotation_euler = (0, random.uniform(-0.2, 0.1), ang)
        o.data.materials.append(PALM)
        sm = o.modifiers.new('s', 'SOLIDIFY'); sm.thickness = 0.03


# casas al oeste de la calle (P. 143-D) y al este (P. 143 resto)
walls = [WALLW, WALLC, WALLW, WALLG, WALLC]
for i, cy in enumerate([4, 18, 32, 46]):
    house(-9.5, cy, 10.5, 10.0, 1 + i % 2, walls[i % 5], face='+x' if False else '-y', tile=(i == 2))
for i, cy in enumerate([8, 24, 40]):
    house(84, cy, 11.0, 10.0, 1 + (i + 1) % 2, walls[(i + 2) % 5], tile=(i == 1))
for i, cx in enumerate([-28, 4, 30, 56, 82]):
    house(cx, -26, 11.0, 9.5, 1 + i % 2, walls[(i + 3) % 5], face='+y', tile=(i == 3))
random.seed(11)
for i, cx in enumerate(range(-70, 130, 16)):
    house(cx + random.uniform(-2, 2), 102 + random.uniform(-3, 3), 11.0, 9.5, 1 + i % 2, walls[i % 5], tile=(i % 3 == 1))
for i, cy in enumerate([-6, 58]):
    house(84, cy, 10.5, 9.5, 1, walls[(i + 1) % 5])
# árboles sueltos dentro del solar y arboleda en la cañada
for (x, y) in [(28, 30), (45, 50), (20, 12), (55, 22), (38, 62)]:
    tree(x, y, random.uniform(5, 7), random.uniform(2.4, 3.2))
for (x, y) in [(60, 40), (16, 45)]:
    palm(x, y)
for x, y in cn[::2]:
    tree(x + random.uniform(-2, 2), y + random.choice([-1.5, 11]), random.uniform(6, 10), random.uniform(3, 4.5))
for i in range(50):
    a = random.uniform(-200, 220); b = random.uniform(95, 200)
    tree(a, b, random.uniform(6, 11), random.uniform(3, 5)) if random.random() < 0.7 else palm(a, b, random.uniform(7, 11))
# lomas al fondo
bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=40, size=1, location=(0, 650, 0))
hl = bpy.context.object; hl.scale = (1600, 300, 1); bpy.ops.object.transform_apply(scale=True)
t = bpy.data.textures.new('lomas', 'CLOUDS'); t.noise_scale = 140; t.noise_depth = 2
dm = hl.modifiers.new('d', 'DISPLACE'); dm.texture = t; dm.texture_coords = 'GLOBAL'; dm.strength = 90; dm.mid_level = 0.3
hl.data.materials.append(HILL); bpy.ops.object.shade_smooth()

# ---------- Luz, cielo y cámara ----------
w = bpy.data.worlds.new('cielo'); sc.world = w; w.use_nodes = True
sky = w.node_tree.nodes.new('ShaderNodeTexSky')
for st in ('MULTIPLE_SCATTERING', 'NISHITA', 'PREETHAM'):
    try: sky.sky_type = st; break
    except Exception: pass
try:
    sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(215)
    sky.air_density = 1.0; sky.aerosol_density = 1.6 if hasattr(sky, 'aerosol_density') else 1
except Exception: pass
bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = 0.22
w.node_tree.links.new(sky.outputs['Color'], bg.inputs['Color'])
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 3.4; sun.angle = math.radians(1.2); sun.color = (1.0, 0.96, 0.9)
so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
so.rotation_euler = Euler((math.radians(52), 0, math.radians(215)), 'XYZ')
# neblina de distancia

cam = bpy.data.cameras.new('cam'); cam.lens = 30; cam.sensor_width = 36
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 5000
co.location = (CX + 28.0, CY - 92.0, 62.0)
tgt = Vector((CX, CY + 6.0, 0.0))
co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'AgX' if 'AgX' in [x.identifier for x in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.render.threads_mode = 'AUTO'; sc.view_settings.exposure = -1.45
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('LISTO', OUT)
