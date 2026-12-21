# Ilustración 3D de referencia: solar de 5,681.26 m² cerca de la playa en Punta Rucia, Puerto Plata.
import bpy, math, random, sys, bmesh
from mathutils import Vector, Euler
W, H, SPP, OUT = int(sys.argv[-4]), int(sys.argv[-3]), int(sys.argv[-2]), sys.argv[-1]
src = open(__file__.replace('playa.py', 'escena.py')).read()
# reutiliza materiales y funciones de escena.py (sin construir su escena)
exec(src[:src.index('# ---------- Terreno y calles')].replace('W, H, SPP, OUT = int(sys.argv[-4]), int(sys.argv[-3]), int(sys.argv[-2]), sys.argv[-1]', ''))
exec(src[src.index('def window('):src.index('def lot_wall(')])
exec(src[src.index('LEAFT = '):src.index('for (x, y) in [(-12')])
random.seed(11)

GREEN = tex_mat('monte', (0.06, 0.13, 0.03), (0.14, 0.21, 0.05), 0.08, 20, c3=(0.22, 0.24, 0.10), patch=0.06)
SAND = tex_mat('arena', (0.78, 0.70, 0.55), (0.88, 0.81, 0.66), 0.3, 25, rough=0.9, bump=0.15)
DIRT = tex_mat('camino', (0.55, 0.48, 0.38), (0.66, 0.60, 0.50), 0.5, 30, rough=0.95, bump=0.2)
SCRUB = tex_mat('maleza', (0.16, 0.19, 0.07), (0.28, 0.27, 0.12), 0.3, 40, bump=0.8, c3=(0.42, 0.36, 0.24), patch=0.12)
POOL = mat('piscina', (0.10, 0.55, 0.65), 0.05, 0.5)

def water():
    m = bpy.data.materials.new('mar'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 0.06
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.6
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 4000
    L.new(sp.outputs['Y'], mr.inputs['Value'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.02; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(mr.outputs[0], ad.inputs[0]); 
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 0.25; L.new(nz.outputs['Fac'], mu.inputs[0]); L.new(mu.outputs[0], ad.inputs[1])
    r = N.new('ShaderNodeValToRGB'); E_ = r.color_ramp.elements
    E_[0].position = 0.0; E_[0].color = (0.30, 0.80, 0.76, 1); E_[1].position = 0.6; E_[1].color = (0.09, 0.40, 0.60, 1)
    e = r.color_ramp.elements.new(0.04); e.color = (0.06, 0.52, 0.62, 1)
    L.new(ad.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
    w = N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 1.2; w.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], w.inputs['Vector'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.12; L.new(w.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
SEA = water()

def poly(name, pts, z, m):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z)) for x, y in pts]; bm.faces.new(vs)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o

def inside(p, pts):
    x, y = p; c = False
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c


# ---------- Prototipos (una malla compartida por muchas copias: rápido) ----------
def proto(fn, *a):
    antes = set(bpy.data.objects); fn(*a)
    nuevos = [o for o in bpy.data.objects if o not in antes]
    bpy.ops.object.select_all(action='DESELECT')
    for o in nuevos: o.select_set(True)
    bpy.context.view_layer.objects.active = nuevos[0]
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.join()
    o = bpy.context.object; sc.cursor.location = (0, 0, 0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.hide_render = True; return o
def place(P, x, y, s=1.0):
    o = P.copy(); bpy.context.collection.objects.link(o); o.hide_render = False
    o.location = (x, y, 0); o.rotation_euler = (0, 0, random.uniform(0, 6.3)); o.scale = (s, s, s); return o

# ---------- Solar (polígono del título, a escala de 5,681.26 m²) ----------
S = [(-67.0, 30.71), (11.17, 58.62), (22.33, -13.96), (55.83, -10.05), (71.47, -45.78), (39.08, -43.55), (5.58, -30.71), (-22.33, -10.05), (-44.67, 11.17)]
plane('campo', -900, -900, 900, 120, -0.02, GREEN)
poly('solar', S, 0.02, SCRUB)
BUSH = bpy.data.textures.new('mata', 'CLOUDS'); BUSH.noise_scale = 0.4
def bush(x, y, r, m=LEAF):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(x, y, r * 0.35))
    o = bpy.context.object; o.scale = (1, 1, 0.6)
    dm = o.modifiers.new('d', 'DISPLACE'); dm.texture = BUSH; dm.texture_coords = 'GLOBAL'; dm.strength = r * 0.5
    o.data.materials.append(m)
xs = [p[0] for p in S]; ys = [p[1] for p in S]
n = 0; BP = []
while n < 160:
    p = (random.uniform(min(xs), max(xs)), random.uniform(min(ys), max(ys)))
    if inside(p, S):
        if n < 6: bush(*p, random.uniform(0.6, 1.3), random.choice([LEAF, SCRUB])); BP.append(bpy.context.object)
        else: o = random.choice(BP).copy(); bpy.context.collection.objects.link(o); o.location = (p[0], p[1], o.location.z); s_ = random.uniform(0.6, 1.4); o.scale = (s_, s_, 0.6 * s_)
        n += 1
# linderos: mojones, estacas, hilo y cinta
for i, (x, y) in enumerate(S):
    box(f'mojon{i}', (x, y, 0.2), (0.35, 0.35, 0.4), RED, 0.02)
    box(f'estaca{i}', (x, y, 0.75), (0.09, 0.09, 1.5), STAKE)
    box(f'cinta{i}', (x, y, 1.4), (0.12, 0.03, 0.18), FLAG)
    (x1, y1) = S[(i + 1) % len(S)]
    cyl(f'hilo{i}', (x, y, 0.45), (x1, y1, 0.45), 0.05, STRING, 6)

# ---------- Camino curvo por el sur del solar ----------
R = [(-140, 85), (-67, 30.71), (-44.67, 11.17), (-22.33, -10.05), (5.58, -30.71), (39.08, -43.55), (71.47, -45.78), (130, -48), (220, -40)]
def strip(name, path, d1, d2, z, m):
    bm = bmesh.new(); A = []; B = []
    for i, (x, y) in enumerate(path):
        a = path[max(i - 1, 0)]; b = path[min(i + 1, len(path) - 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, ty); nx, ny = ty / l, -tx / l  # normal hacia afuera (sur)
        A.append(bm.verts.new((x + nx * d1, y + ny * d1, z))); B.append(bm.verts.new((x + nx * d2, y + ny * d2, z)))
    for i in range(len(path) - 1): bm.faces.new((A[i], A[i + 1], B[i + 1], B[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
strip('camino', R, 1.0, 6.5, 0.03, DIRT)

# ---------- Casas de playa entre el solar y el mar ----------
for (cx, cy, w, d, f, wall, tile) in [(-40, 75, 13, 10, 2, WALLW, True), (-8, 92, 16, 11, 1, WALLC, False), (40, 78, 12, 10, 2, WALLW, False), (75, 95, 14, 10, 1, WALLW, True), (-80, 100, 12, 9, 1, WALLC, True)]:
    house(cx, cy, w, d, f, wall, face='-y', tile=tile)
plane('piscina', -16, 104, -2, 110, 0.06, POOL); plane('borde', -17, 103, -1, 111, 0.04, CONC)

# ---------- Playa, mar y muelle ----------
plane('arena', -900, 118, 900, 138, 0.0, SAND)
plane('mar', -300000, 132, 300000, 300000, -0.25, SEA)
box('muelle', (-30, 165, 0.6), (2.2, 60, 0.25), WOOD)
for k in range(8): box('pilote', (-30 + (1 if k % 2 else -1), 140 + k * 7.5, 0.1), (0.25, 0.25, 1.2), WOOD)
box('muelle_t', (-30, 195, 0.6), (10, 2.4, 0.25), WOOD)

# ---------- Vegetación ----------
TP = [proto(tree, 0, 0, random.uniform(5, 8), random.uniform(2.6, 4.0)) for _ in range(5)]
PP = [proto(palm, 0, 0, random.uniform(7, 10)) for _ in range(4)]
for P in TP + PP: P.hide_render = True
def T(x, y): place(random.choice(TP), x, y, random.uniform(0.8, 1.3))
def Pm(x, y): place(random.choice(PP), x, y, random.uniform(0.85, 1.15))
for i in range(130):
    x, y = random.uniform(-240, 240), random.uniform(62, 120)
    (Pm if random.random() < 0.6 else T)(x, y)
cerca = lambda x, y: min(math.hypot(x - a, y - b) for a, b in R + [((R[i][0] + R[i+1][0]) / 2, (R[i][1] + R[i+1][1]) / 2) for i in range(len(R) - 1)])
k = 0
while k < 520:
    x, y = random.uniform(-320, 320), random.uniform(-320, 62)
    if inside((x, y), S) or cerca(x, y) < 11: continue
    (T if random.random() < 0.8 else Pm)(x, y); k += 1
for (x, y) in [(-5, 20), (30, 5), (-35, 18)]: Pm(x, y)

# ---------- Luz, cielo y cámara ----------
w = bpy.data.worlds.new('cielo'); sc.world = w; w.use_nodes = True
sky = w.node_tree.nodes.new('ShaderNodeTexSky')
for st in ('MULTIPLE_SCATTERING', 'NISHITA', 'PREETHAM'):
    try: sky.sky_type = st; break
    except Exception: pass
try: sky.sun_elevation = math.radians(42); sky.sun_rotation = math.radians(160)
except Exception: pass
bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = 0.25
w.node_tree.links.new(sky.outputs['Color'], bg.inputs['Color'])
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 3.0; sun.angle = math.radians(1.2); sun.color = (1.0, 0.97, 0.92)
so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
so.rotation_euler = Euler((math.radians(48), 0, math.radians(160)), 'XYZ')
CAM, TGT = (78.0, -108.0, 52.0), (2.0, 30.0, 0.0)
cam = bpy.data.cameras.new('cam'); cam.lens = 30; cam.sensor_width = 36; cam.clip_end = 400000
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = CAM; co.rotation_euler = (Vector(TGT) - Vector(CAM)).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'AgX' if 'AgX' in [x.identifier for x in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.view_settings.exposure = -1.6
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('LISTO', OUT)
