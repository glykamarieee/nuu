"""NÚU bamboo hall, modelled from the cafe's own photos and path traced in Blender.

blender -b --factory-startup -P hall.py -- OUT_DIR W H SAMPLES FRAMES [START END]   (END is exclusive)
"""
import bpy, math, os, random, sys
import numpy as np
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, W, H_PX, SPP, FRAMES = os.path.abspath(argv[0]), int(argv[1]), int(argv[2]), int(argv[3]), int(argv[4])
picks = [int(i) for i in argv[5].split(",")] if len(argv) == 6 else range(*(int(a) for a in argv[5:7])) if len(argv) > 6 else range(FRAMES)
R = random.Random(7)
H, X, STEP, ROWS = 7.0, 5.0, 8.2, 5
WALL, Y0, Y1 = 10.2, -9.0, ROWS * STEP - 2.2
D = bpy.data
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
root = S.collection

# ---------------------------------------------------------------- materials
class Mat:
    def __init__(s, name):
        s.m = D.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.n = s.t.nodes; s.n.clear()
        s.out = s.n.new("ShaderNodeOutputMaterial")
    def add(s, kind, props=None, **ins):
        n = s.n.new("ShaderNode" + kind)
        for k, v in (props or {}).items(): setattr(n, k, v)
        for k, v in ins.items(): s.put(n, k.replace("_", " "), v)
        return n
    def put(s, n, key, v):
        sock = n.inputs[int(key[1:])] if key[0] == "i" and key[1:].isdigit() else n.inputs[key]
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: sock.default_value = v
    def math(s, op, a, b=0.0, c=0.0): return s.add("Math", {"operation": op}, i0=a, i1=b, i2=c).outputs[0]
    def ramp(s, fac, stops):
        n = s.add("ValToRGB", Fac=fac); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(0.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = (*c, 1) if len(c) == 3 else c
        return n.outputs[0]
    def mul(s, a, b, f=1.0): return s.add("MixRGB", {"blend_type": "MULTIPLY"}, Fac=f, Color1=a, Color2=b).outputs[0]
    def bump(s, h, strength=0.5, dist=0.01): return s.add("Bump", Height=h, Strength=strength, Distance=dist).outputs[0]
    def bsdf(s, **k):
        n = s.add("BsdfPrincipled", None, **k); s.t.links.new(n.outputs[0], s.out.inputs[0]); return n

def plain(name, color, rough=0.5, **k):
    m = Mat(name); m.bsdf(Base_Color=(*color, 1), Roughness=rough, **k); return m.m
def glow(name, color, strength):
    m = Mat(name); e = m.add("Emission", Color=(*color, 1), Strength=strength); m.t.links.new(e.outputs[0], m.out.inputs[0]); return m.m

def bamboo():
    m = Mat("bamboo"); a = m.add("Attribute", {"attribute_name": "pole"}); sep = m.add("SeparateColor", Color=a.outputs["Color"]).outputs
    rnd, along, seed = sep[0], sep[1], sep[2]                       # colour pick, metres along the pole / 4, joint offset
    metres = m.math("MULTIPLY", along, 4.0)
    base = m.ramp(rnd, [(0, (.30, .155, .055)), (.18, (.48, .275, .105)), (.5, (.63, .40, .175)), (.8, (.73, .50, .245)), (1, (.80, .61, .34))])
    co = m.add("TexCoord").outputs["Object"]
    v = m.add("CombineXYZ", X=m.math("MULTIPLY", rnd, 91.0), Y=m.math("MULTIPLY", metres, 1.7), Z=m.math("MULTIPLY", seed, 57.0)).outputs[0]
    blotch = m.add("TexNoise", Vector=v, Scale=1.6, Detail=5.0, Roughness=.62).outputs[0]
    fine = m.add("TexNoise", Vector=m.add("Mapping", Vector=co, Scale=(60, 60, 5)).outputs[0], Scale=1.0, Detail=4.0).outputs[0]
    col = m.mul(base, m.ramp(blotch, [(.3, (.58, .5, .42)), (.52, (1, 1, 1)), (.75, (1.0, .93, .82))]))
    col = m.mul(col, m.ramp(fine, [(.32, (.74, .68, .6)), (.6, (1, 1, 1))]))
    # joints: a pale raised lip with a dark line under it, every 28 to 36 cm
    f = m.math("FRACT", m.math("ADD", m.math("DIVIDE", metres, m.math("ADD", .27, m.math("MULTIPLY", seed, .1))), m.math("MULTIPLY", seed, 13.0)))
    d = m.math("ABSOLUTE", m.math("SUBTRACT", f, .5))
    col = m.mul(col, m.ramp(d, [(0, (.3, .2, .12)), (.014, (.36, .25, .16)), (.03, (1.0, .95, .86)), (.06, (.86, .8, .72)), (.16, (1, 1, 1))]))
    height = m.ramp(d, [(0, (.35,) * 3), (.012, (.4,) * 3), (.026, (1,) * 3), (.06, (.55,) * 3), (.12, (.5,) * 3)])
    height = m.math("ADD", height, m.math("MULTIPLY", fine, .16))
    m.bsdf(Base_Color=col, Roughness=m.ramp(blotch, [(.3, (.62,) * 3), (.7, (.36,) * 3)]), Normal=m.bump(height, .8, .008), Coat_Weight=.12, Coat_Roughness=.28)
    return m.m

def wood(name, dark, light, scale=1.0, rough=.36):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; o = m.add("ObjectInfo").outputs["Random"]
    v = m.add("Mapping", Vector=co, Scale=(2.2 * scale, 26 * scale, 26 * scale)); m.put(v, "Location", m.add("CombineXYZ", X=m.math("MULTIPLY", o, 40.0)).outputs[0])
    n = m.add("TexNoise", Vector=v.outputs[0], Scale=1.0, Detail=6.0, Distortion=.7).outputs[0]
    m.bsdf(Base_Color=m.ramp(n, [(.28, dark), (.7, light)]), Roughness=rough, Normal=m.bump(n, .12, .003), Coat_Weight=.15, Coat_Roughness=.2); return m.m

def stone():
    m = Mat("floor"); co = m.add("TexCoord").outputs["Object"]
    b = m.add("TexBrick", {"offset": 0.0, "squash": 1.0}, Vector=co, Color1=(.40, .315, .225, 1), Color2=(.46, .365, .265, 1), Mortar=(.17, .125, .085, 1), Scale=1.0, Mortar_Size=.004, Brick_Width=1.2, Row_Height=1.2)
    n = m.add("TexNoise", Vector=co, Scale=2.6, Detail=9.0, Roughness=.66).outputs[0]; s = m.add("TexNoise", Vector=co, Scale=70.0, Detail=3.0).outputs[0]
    col = m.mul(m.mul(b.outputs[0], m.ramp(n, [(.3, (.76, .74, .71)), (.7, (1, 1, 1))])), m.ramp(s, [(.35, (.86, .85, .83)), (.6, (1, 1, 1))]))
    h = m.math("ADD", m.math("MULTIPLY", b.outputs[1], -1.0), m.math("MULTIPLY", n, .06))
    m.bsdf(Base_Color=col, Roughness=m.ramp(n, [(.3, (.2,) * 3), (.72, (.38,) * 3)]), Normal=m.bump(h, .35, .004)); return m.m

def image(name, arr):
    h, w = arr.shape[:2]; im = D.images.new(name, w, h, alpha=True, float_buffer=False); im.colorspace_settings.name = "Non-Color"
    px = np.ones((h, w, 4), np.float32); px[..., :arr.shape[2]] = arr; im.pixels.foreach_set(px.ravel()); im.pack(); return im
def weave_tex(n=512, k=8):
    y, x = np.mgrid[0:n, 0:n] / n * k; ix, iy = x.astype(int), y.astype(int); over = ((ix + iy) % 4) < 2     # 2/2 twill, as on the real panels
    fx, fy = x % 1, y % 1; prof = np.where(over, np.sin(fx * np.pi) ** .5, np.sin(fy * np.pi) ** .5)
    rs = np.random.RandomState(3); tone = np.where(over, rs.rand(k)[ix], rs.rand(k)[iy]); fib = np.where(over, rs.rand(n)[(fx * 60).astype(int) + ix * 60 % n], rs.rand(n)[(fy * 60).astype(int) + iy * 60 % n])
    return np.dstack([prof, tone * .6 + fib * .4, over * 1.0])
def woven():
    m = Mat("woven ceiling"); im = image("weave", weave_tex()); co = m.add("TexCoord").outputs["Object"]
    t = m.add("TexImage", {"image": im}, Vector=m.add("Mapping", Vector=co, Scale=(5.2, 5.2, 5.2)).outputs[0]); c = m.add("SeparateColor", Color=t.outputs[0]).outputs
    col = m.mul(m.ramp(c[1], [(.1, (.36, .185, .06)), (.9, (.60, .345, .13))]), m.ramp(c[0], [(0, (.25, .2, .16)), (.6, (1, 1, 1))]))
    big = m.add("TexNoise", Vector=co, Scale=.7, Detail=3.0).outputs[0]; col = m.mul(col, m.ramp(big, [(.3, (.8, .77, .72)), (.7, (1, 1, 1))]))
    m.bsdf(Base_Color=col, Roughness=.5, Normal=m.bump(c[0], .5, .006)); return m.m
def cane():
    n = 128; y, x = np.mgrid[0:n, 0:n] / n; hole = np.minimum.reduce([np.abs(x - .5), np.abs(y - .5)]) ; a = ((np.abs(x - .5) < .3) & (np.abs(y - .5) < .3) & (np.abs(x - .5) + np.abs(y - .5) < .42))
    m = Mat("cane"); im = image("cane", np.dstack([1.0 - a] * 3)); t = m.add("TexImage", {"image": im}, Vector=m.add("Mapping", Vector=m.add("TexCoord").outputs["UV"], Scale=(34, 15, 1)).outputs[0])
    b = m.bsdf(Base_Color=(.62, .43, .21, 1), Roughness=.5); m.put(b, "Alpha", t.outputs[0]); return m.m
def leaf():
    m = Mat("leaf"); o = m.add("ObjectInfo").outputs["Random"]; n = m.add("TexNoise", Vector=m.add("TexCoord").outputs["Object"], Scale=1.7).outputs[0]
    col = m.ramp(m.math("ADD", m.math("MULTIPLY", o, .5), m.math("MULTIPLY", n, .5)), [(.2, (.022, .07, .012)), (.55, (.06, .155, .022)), (.85, (.16, .27, .045))])
    a = m.add("BsdfPrincipled", None, Base_Color=col, Roughness=.38); tr = m.add("BsdfTranslucent", Color=m.mul(col, (1, 1, .45, 1)))
    mx = m.add("MixShader", None, i0=.4, i1=a.outputs[0], i2=tr.outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); return m.m
def glass():
    m = Mat("glass"); fr = m.math("MINIMUM", m.math("MULTIPLY", m.add("LayerWeight", Blend=.12).outputs[0], .6), .22)
    mx = m.add("MixShader", None, i0=fr, i1=m.add("BsdfTransparent", Color=(.96, .98, .96, 1)).outputs[0], i2=m.add("BsdfGlossy", Color=(1, 1, 1, 1), Roughness=.01).outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); return m.m
def pastry():
    m = Mat("pastry"); co = m.add("TexCoord").outputs["Object"]; n = m.add("TexNoise", Vector=co, Scale=22.0, Detail=5.0).outputs[0]
    m.bsdf(Base_Color=m.ramp(n, [(.3, (.24, .075, .014)), (.52, (.5, .2, .045)), (.75, (.74, .42, .14))]), Roughness=.32, Normal=m.bump(n, .4, .006), Coat_Weight=.35, Coat_Roughness=.2); return m.m

M = dict(bamboo=bamboo(), oak=wood("oak", (.17, .07, .024), (.36, .17, .065)), walnut=wood("walnut", (.09, .038, .015), (.2, .09, .036)), top=wood("table", (.2, .085, .03), (.42, .2, .08), .6, .26),
    floor=stone(), woven=woven(), cane=cane(), leaf=leaf(), glass=glass(), pastry=pastry(), linen=plain("linen", (.66, .55, .41), .92, Sheen_Weight=.3), plaster=plain("plaster", (.66, .56, .43), .75),
    white=plain("white", (.8, .77, .7), .35), ceramic=plain("ceramic", (.84, .8, .72), .18), coffee=plain("coffee", (.12, .045, .014), .2), dark=plain("bronze", (.05, .033, .022), .35, Metallic=.6),
    seam=plain("seam", (.13, .06, .02), .6), pot=plain("pot", (.32, .13, .055), .7), soil=plain("soil", (.03, .018, .01), 1), grass=plain("grass", (.045, .09, .02), 1), core=plain("core", (.05, .022, .007), 1),
    lamp=glow("lamp", (1, .72, .4), 60), strip=glow("strip", (1, .56, .2), 11), candle=glow("candle", (1, .6, .24), 16), case=glow("case", (1, .84, .6), 9))

# ---------------------------------------------------------------- geometry
def mesh(name, v, f, mat, smooth=True, uv=None):
    me = D.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(q) for q in f]); me.materials.append(M[mat]); me.shade_smooth() if smooth else me.shade_flat()
    if uv is not None:
        l = me.uv_layers.new(); idx = np.empty(len(me.loops), int); me.loops.foreach_get("vertex_index", idx); l.data.foreach_set("uv", np.asarray(uv, np.float32)[idx].ravel())
    return me
def put(me, loc=(0, 0, 0), rot=(0, 0, 0), scale=1, coll=None):
    o = D.objects.new(me.name, me); o.location = loc; o.rotation_euler = rot; o.scale = (scale,) * 3 if not hasattr(scale, "__len__") else scale; (coll or root).objects.link(o); return o
def lathe(name, prof, mat, n=48, smooth=True):
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(prof) - 1) for i in range(n)]
    return mesh(name, v, f, mat, smooth)
def box(name, sx, sy, sz, mat, bevel=.012):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, sz / 2), verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, .45 * min(sx, sy, sz)), segments=3, profile=.6, affect="EDGES")
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(M[mat]); me.shade_smooth()
    me.shade_auto_smooth(angle=.7) if hasattr(me, "shade_auto_smooth") else None; return me
def tube(pts, rad, n=10):
    pts = [Vector(p) for p in pts]; v, f = [], []; up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = t.cross(up if abs(t.z) < .95 else Vector((1, 0, 0))).normalized(); b = t.cross(a); r = rad[i] if hasattr(rad, "__len__") else rad
        v += [p + (a * math.cos(k * 2 * math.pi / n) + b * math.sin(k * 2 * math.pi / n)) * r for k in range(n)]
    for i in range(len(pts) - 1): f += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    f += [tuple(range(n))[::-1], tuple((len(pts) - 1) * n + k for k in range(n))]; return v, f
def join(parts):
    v, f = [], []
    for a, b in parts: o = len(v); v += a; f += [tuple(i + o for i in q) for q in b]
    return v, f

prof = lambda z: .74 + 3.3 * (z / H) ** 2.25
def column(seed):
    """Bamboo laid in overlapping tiers, like shingles: more poles in each tier as the column widens."""
    q = random.Random(seed); V, F, C = [], [], []; NS, NR = 9, 8
    for z0, z1 in ((.0, 1.72), (1.62, 3.5), (3.4, 5.15), (5.05, 7.05)):
        rad = .033; count = int(2 * math.pi * prof(z1) / (rad * 1.86)); lift = .011
        for i in range(count):
            a = 2 * math.pi * (i + q.uniform(-.13, .13)) / count; r0 = rad * q.uniform(.78, 1.18); rnd = min(1, max(0, q.gauss(.55, .23))); seed_ = q.random(); off = q.uniform(-.011, .009); lo = z0 + q.uniform(-.02, .012) * (z0 > 0); hi = z1 + q.uniform(-.012, .02); lean = q.uniform(-.012, .012); wob = q.uniform(0, 6.3)
            base = len(V); length = 0; last = None
            for s in range(NR):
                t = s / (NR - 1); z = lo + (hi - lo) * t; r = prof(max(z, 0)) + off + lift * (1 - t) + .006 * math.sin(wob + t * 5); aa = a + lean * t + .004 * math.sin(wob + t * 4); p = Vector((r * math.cos(aa), r * math.sin(aa), z))
                if last: length += (p - last).length
                last = p; dr = (prof(z + .05) - prof(max(z - .05, 0))) / .1; T = Vector((dr * math.cos(aa), dr * math.sin(aa), 1)).normalized(); B = Vector((-math.sin(aa), math.cos(aa), 0)); N = B.cross(T); rr = r0 * (1.06 - .14 * t)
                for k in range(NS):
                    th = 2 * math.pi * k / NS; V.append(p + (N * math.cos(th) + B * math.sin(th)) * rr); C.append((rnd, length / 4, seed_, 1))
            for s in range(NR - 1): F += [(base + s * NS + k, base + s * NS + (k + 1) % NS, base + (s + 1) * NS + (k + 1) % NS, base + (s + 1) * NS + k) for k in range(NS)]
            F += [tuple(base + k for k in range(NS))[::-1], tuple(base + (NR - 1) * NS + k for k in range(NS))]
    me = mesh("column", V, F, "bamboo"); at = me.color_attributes.new("pole", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.asarray(C, np.float32).ravel()); return me
cols = [column(1), column(2)]
core = lathe("core", [(prof(H * i / 20) - .035, H * i / 20) for i in range(21)], "core", 64)
ring = lathe("plinth", [(.80, 0), (1.02, 0), (1.03, .02), (1.03, .14), (1.0, .17), (.78, .17)], "plaster", 72)

def light(kind, loc, energy, color=(1, .7, .4), aim=None, **k):
    l = D.lights.new(kind.lower(), kind); l.energy = energy; l.color = color
    for a, b in k.items(): setattr(l, a, b)
    o = D.objects.new(kind, l); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    root.objects.link(o); return o

spot_can = lathe("can", [(0, .0), (.05, .0), (.055, .012), (.055, .13), (.03, .15), (0, .15)], "white", 24); lens = lathe("lens", [(0, -.002), (.04, -.002)], "lamp", 20); up_can = lathe("uplight", [(0, .075), (.045, .075), (.055, .06), (.055, 0)], "dark", 20)
for r in range(-1, ROWS):
    for s in (-1, 1):
        x, y = s * X, r * STEP + 4; a = R.uniform(0, 6.28); put(cols[(r + (s > 0)) % 2], (x, y, 0), (0, 0, a)); put(core, (x, y, 0)); put(ring, (x, y, 0))
        for k in range(5):
            t = a + k * 2 * math.pi / 5; c, q = math.cos(t), math.sin(t); put(up_can, (x + 1.16 * c, y + 1.16 * q, 0))
            light("SPOT", (x + 1.16 * c, y + 1.16 * q, .1), 50, (1, .64, .34), (x + 1.55 * c, y + 1.55 * q, 5), spot_size=1.45, spot_blend=.9, shadow_soft_size=.05)

# shell
def plane(name, x0, x1, y0, y1, z, mat): return put(mesh(name, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], mat, False))
plane("floor", -WALL, WALL, Y0, Y1 + .3, 0, "floor"); plane("ceiling", -WALL, WALL, Y0, Y1, H, "woven"); plane("ground", -60, 60, -40, 110, -.06, "grass")
for i in range(-6, 7):
    if abs(i * 1.75) < WALL: put(box("batten", .035, Y1 - Y0, .02, "seam", 0), (i * 1.75 + .875, (Y0 + Y1) / 2, H - .02))
for k in range(int((Y1 - Y0) / 1.75) + 1): put(box("batten", 2 * WALL, .035, .02, "seam", 0), (0, Y0 + k * 1.75, H - .02))
put(box("back", 2 * WALL, .2, H, "plaster", 0), (0, Y0, 0))
beam = box("beam", .28, .34, 1, "oak")
for s in (-1, 1):
    put(box("lintel", .3, Y1 - Y0, .42, "oak"), (s * WALL, (Y0 + Y1) / 2, 3.9)); put(box("sill", .34, Y1 - Y0, .3, "plaster"), (s * WALL, (Y0 + Y1) / 2, 0)); put(mesh("pane", [(s * WALL, Y0, .3), (s * WALL, Y1, .3), (s * WALL, Y1, H), (s * WALL, Y0, H)], [(0, 1, 2, 3)], "glass", False))
    y = Y0
    while y <= Y1 + .1: put(box("post", .16, .13, H, "oak"), (s * WALL, y, 0)); y += STEP / 4
for x in (-WALL, -6.8, -3.4, -1.7, 1.7, 3.4, 6.8, WALL): put(box("post", .13, .16, H, "oak"), (x, Y1, 0))
put(box("lintel", 2 * WALL, .3, .36, "oak"), (0, Y1, 3.3))
for a, b in ((-WALL, -1.7), (1.7, WALL)): put(mesh("pane", [(a, Y1, .05), (b, Y1, .05), (b, Y1, 3.3), (a, Y1, 3.3)], [(0, 1, 2, 3)], "glass", False))
put(mesh("pane", [(-WALL, Y1, 3.6), (WALL, Y1, 3.6), (WALL, Y1, H), (-WALL, Y1, H)], [(0, 1, 2, 3)], "glass", False))
# rolled bamboo blinds
slat = box("slat", .008, STEP / 4 - .2, .02, "oak", 0)
for s in (-1, 1):
    y = Y0 + STEP / 8
    while y < Y1:
        drop = R.choice((.7, 1.1, 1.5, 2.1))
        for k in range(int(drop / .034)): put(slat, (s * (WALL - .17), y, 6.95 - k * .034), (0, R.uniform(-.3, .3), 0))
        y += STEP / 4

# ceiling fans, air vents and spotlights
fan_v = []; blade = [(.12, -.05, 0), (.3, -.1, .012), (.78, -.075, .02), (.84, -.02, .018), (.8, .055, .0), (.3, .07, -.014), (.12, .05, -.008)]
fan = mesh("fan", [tuple(Matrix.Rotation(k * 2.0944, 3, "Z") @ Vector(p)) for k in range(3) for p in blade], [tuple(range(k * 7, k * 7 + 7)) for k in range(3)], "white", False)
hub = lathe("hub", [(0, -.07), (.09, -.07), (.13, -.03), (.13, .06), (.03, .09), (.03, .48), (0, .48)], "white", 32); vent = lathe("vent", [(0, .0), (.2, .0), (.21, -.02), (.25, -.02), (.26, .01), (.33, .01), (.34, -.02), (.43, -.03), (.46, 0)], "white", 56)
fans = []
for r in range(-1, ROWS):
    y = r * STEP + 8.1 - 4; fans.append(put(fan, (0, y, H - .5), (0, 0, R.uniform(0, 6)))); put(hub, (0, y, H - .5))
    if y + STEP / 2 < Y1: put(vent, (0, y + STEP / 2, H - .015))
    for x, dy in ((-.62, 2.2), (.62, 2.2), (-.62, 6), (.62, 6)):
        if y + dy > Y1 - .3: continue
        put(spot_can, (x, y + dy, H - .18), (0, 0, 0)); put(lens, (x, y + dy, H - .181)); light("SPOT", (x, y + dy, H - .2), 430, (1, .76, .5), (x * 5.2, y + dy + (1.8 if dy < 4 else -1.8), 0), spot_size=1.25, spot_blend=.7, shadow_soft_size=.04)

# furniture
def chair():
    c = D.collections.new("chair"); L = [(.21, .2), (-.21, .2), (.2, -.2), (-.2, -.2)]; parts = [tube([(x * 1.12, y * 1.15, 0), (x, y, .43)], [.013, .02]) for x, y in L]
    arc = lambda r, z, a0, a1, n=22, tilt=0: [(r * math.cos(a), r * math.sin(a) - tilt, z + .03 * max(0, -math.sin(a))) for a in np.linspace(a0, a1, n)]
    parts += [tube([(.255 * math.cos(a), .255 * math.sin(a), .42) for a in np.linspace(0, 2 * math.pi, 33)], .02, 8), tube(arc(.29, .73, math.pi * .96, math.pi * 2.04), [.012] + [.021] * 20 + [.012]), tube(arc(.272, .5, math.pi * 1.06, math.pi * 1.94), .011)]
    parts += [tube([(.25 * math.cos(a), .25 * math.sin(a), .42), (.29 * math.cos(a), .29 * math.sin(a), .735)], .014) for a in (math.pi * 1.02, math.pi * 1.3, math.pi * 1.7, math.pi * 1.98)]
    put(mesh("frame", *join(parts), "oak"), coll=c); put(lathe("cushion", [(0, .5), (.17, .5), (.225, .49), (.245, .465), (.24, .435), (0, .43)], "linen", 40), coll=c)
    a = np.linspace(math.pi * 1.06, math.pi * 1.94, 25); v = [(rr * math.cos(t), rr * math.sin(t), z + .03 * max(0, -math.sin(t))) for rr, z in ((.274, .505), (.288, .72)) for t in a]; put(mesh("back", v, [(i, i + 1, i + 26, i + 25) for i in range(24)], "cane", True, [(i / 24, j) for j in (0, 1) for i in range(25)]), coll=c); return c
def table():
    c = D.collections.new("table"); put(lathe("top", [(0, .705), (.4, .705), (.44, .715), (.452, .73), (.446, .748), (.43, .752), (0, .752)], "top", 72), coll=c); put(lathe("leg", [(0, 0), (.25, 0), (.25, .018), (.06, .035), (.042, .1), (.045, .62), (.11, .705)], "walnut", 40), coll=c); return c
cup = lathe("cup", [(0, .012), (.022, .012), (.034, .03), (.041, .062), (.043, .066), (.039, .063), (.031, .03), (0, .02)], "ceramic", 36); saucer = lathe("saucer", [(0, .004), (.035, .003), (.07, .014), (.073, .017), (.035, .008), (0, .009)], "ceramic", 40); brew = lathe("brew", [(0, .056), (.0375, .056)], "coffee", 30); dish = lathe("dish", [(0, .004), (.06, .003), (.11, .016), (.114, .02), (.06, .009), (0, .01)], "ceramic", 48)
votive = lathe("votive", [(0, .0), (.03, 0), (.034, .07), (.031, .07), (.028, .01)], "ceramic", 28); flame = lathe("flame", [(0, .085), (.007, .06), (0, .05)], "candle", 10)
def croissant():
    v, f, n, k = [], [], 40, 14
    for i in range(n):
        t = i / (n - 1) * 2 - 1; ang = t * 1.25; w = max(.002, .034 * (1 - abs(t) ** 2.1)) * (1 + .17 * abs(math.sin(t * 9.5))); cx, cy = .075 * math.sin(ang), .075 * (1 - math.cos(ang)); 
        for j in range(k): b = j / k * 2 * math.pi; v.append((cx + w * math.cos(b) * math.sin(ang) * -1, cy + w * math.cos(b) * math.cos(ang), .028 + w * .82 * math.sin(b)))
    for i in range(n - 1): f += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    return mesh("croissant", v, f, "pastry")
bun = lathe("bun", [(0, .0), (.036, .0), (.046, .014), (.045, .032), (.033, .05), (.014, .058), (0, .059)], "pastry", 28); cro = croissant(); CH, TB = chair(), table()
def inst(c, loc, rz=0):
    o = D.objects.new(c.name, None); o.instance_type = "COLLECTION"; o.instance_collection = c; o.location = loc; o.rotation_euler = (0, 0, rz); root.objects.link(o)
def setting(x, y, n=3):
    inst(TB, (x, y, 0), R.uniform(0, 6)); a = R.uniform(0, 6)
    for k in range(n): t = a + k * 2 * math.pi / n + R.uniform(-.12, .12); d = R.uniform(.62, .76); inst(CH, (x + d * math.cos(t), y + d * math.sin(t), 0), t + math.pi / 2 + R.uniform(-.18, .18) + math.pi)
    for k in range(n - 1): t = a + k * 2 * math.pi / n; p = (x + .27 * math.cos(t), y + .27 * math.sin(t), .752); [put(o, p) for o in (saucer, cup, brew)]
    t = a + 3.6; p = (x + .24 * math.cos(t), y + .24 * math.sin(t), .752); put(dish, p); put(cro, (p[0], p[1] - .02, p[2] + .006), (0, 0, R.uniform(0, 6)), 1.05); put(votive, (x, y, .752)); put(flame, (x, y, .752))
for r in range(0, ROWS):
    y = r * STEP + 4
    for s in (-1, 1):
        if r: setting(s * 2.75, y + 2.5, 3); setting(s * 2.9, y - 2.2, 4)
        else: setting(s * 2.8, y + 2.7, 3)
        setting(s * 7.7, y + 2.6, 4); setting(s * 7.8, y - 1.9 + 5.9, 3)
    for s in (-1, 1):                                                         # benches by the glass
        put(box("bench", .62, 3.2, .34, "plaster", .02), (s * 9.6, y + 3.6, .09)); put(box("pad", .6, 3.16, .1, "linen", .04), (s * 9.6, y + 3.6, .43)); put(box("under", .5, 3.0, .03, "strip", 0), (s * 9.6, y + 3.6, .055))

# pastry counters by the door
for s in (-1, 1):
    x, y, L = s * 2.55, 1.0, 3.6; put(box("counter", .86, L, .82, "plaster", .015), (x, y, .1)); put(box("glow", .74, L - .12, .02, "strip", 0), (x, y, .075)); put(box("deck", .9, L + .04, .035, "oak", .008), (x, y, .92))
    for q in (-.42, .42): put(mesh("pane", [(x + q, y - L / 2, .955), (x + q, y + L / 2, .955), (x + q, y + L / 2, 1.3), (x + q, y - L / 2, 1.3)], [(0, 1, 2, 3)], "glass", False))
    put(mesh("pane", [(x - .42, y - L / 2, 1.3), (x + .42, y - L / 2, 1.3), (x + .42, y + L / 2, 1.3), (x - .42, y + L / 2, 1.3)], [(0, 1, 2, 3)], "glass", False))
    for q in (-.42, .42): put(box("rail", .012, L, .012, "dark", 0), (x + q, y, 1.294)); put(box("tube", .014, L - .1, .01, "case", 0), (x + q * .93, y, 1.28))
    for k in range(6):
        yy = y - L / 2 + .32 + k * .59; put(box("tray", .74, .5, .025, "top", .008), (x, yy, .957))
        for i in range(5):
            for j in range(3): o = (cro, bun)[(k + (s > 0)) % 2]; put(o, (x - .28 + i * .14, yy - .15 + j * .15, .98), (0, 0, R.uniform(-.25, .25) + (0 if o is bun else .3)), R.uniform(.92, 1.08))

# plants
def frond(n=26, L=1.5, w=.3, droop=1.1):
    v, f = [], []; P = lambda t: Vector((L * t * (1 - .25 * t * droop), 0, L * (.95 * t - droop * .75 * t * t)))
    for i in range(3, n):
        t = i / n; p = P(t); T = (P(t + .02) - P(t - .02)).normalized(); l = w * math.sin(math.pi * min(1, t * .93 + .1)) ** .7
        for s in (-1, 1):
            d = (Vector((0, s, 0)) * .9 + T * .62 + Vector((0, 0, -.22))).normalized(); wv = T * .017; b = len(v); v += [p - wv * .4, p + d * l * .45 - wv, p + d * l, p + d * l * .45 + wv]; f.append((b, b + 1, b + 2, b + 3))
    sv, sf = tube([P(i / 9) for i in range(10)], [.011 * (1 - i / 11) for i in range(10)], 5); return join([(v, f), (sv, sf)])
def palm(seed, n=17):
    q = random.Random(seed); parts = []
    for i in range(n):
        v, f = frond(L=q.uniform(1.0, 1.75), w=q.uniform(.22, .34), droop=q.uniform(.6, 1.35)); m = Matrix.Rotation(i * 2.4 + q.uniform(-.2, .2), 4, "Z") @ Matrix.Rotation(q.uniform(-.75, .1), 4, "Y"); parts.append(([m @ p for p in v], f))
    return mesh("palm", *join(parts), "leaf")
def broad(seed, n=13):
    q = random.Random(seed); parts = []
    for i in range(n):
        L, w = q.uniform(1.2, 2.3), q.uniform(.17, .3); up = q.uniform(.75, 1.25); K = 12; v = []
        for k in range(K + 1):
            t = k / K; a = .22 + .78 * t; c = Vector((L * math.cos(up) * a, 0, L * math.sin(up) * a - .55 * a ** 3)); ww = w * math.sin(math.pi * min(1, t * .96 + .02)) ** .65; v += [c + Vector((0, -ww, ww * .28)), c, c + Vector((0, ww, ww * .28))]
        f = [(k * 3 + j, k * 3 + j + 1, k * 3 + j + 4, k * 3 + j + 3) for k in range(K) for j in (0, 1)]; st = tube([(0, 0, 0), tuple(v[1])], .014, 5); m = Matrix.Rotation(i * 2.4 + q.uniform(-.3, .3), 4, "Z"); parts += [([m @ p for p in v], f), ([m @ p for p in st[0]], st[1])]
    return mesh("broad", *join(parts), "leaf")
palms, broads = [palm(i) for i in range(3)], [broad(i) for i in range(3)]
pot = lathe("pot", [(0, 0), (.2, 0), (.27, .42), (.285, .46), (.255, .46), (.24, .4), (0, .4)], "pot", 44)
for x, y in [(s * 8.9, r * STEP + 8.6) for r in range(0, ROWS - 1) for s in (-1, 1)] + [(s * 3.5, 3.6) for s in (-1, 1)] + [(s * 2.5, Y1 - .9) for s in (-1, 1)]: put(pot, (x, y, 0)); put(R.choice(palms), (x, y, .38), (0, 0, R.uniform(0, 6)), R.uniform(.72, .9))
for s in (-1, 1):
    y = Y0 - 2
    while y < Y1 + 14:
        for d, sc in ((R.uniform(1.0, 1.7), R.uniform(.7, 1.0)), (R.uniform(2.3, 4), R.uniform(1.0, 1.4)), (R.uniform(6, 9), R.uniform(1.5, 2.3))): put(R.choice(palms + broads), (s * (WALL + d), y + R.uniform(-.5, .5), R.uniform(-.1, .5) * sc), (0, 0, R.uniform(0, 6)), sc)
        y += 1.05
for k in range(90):
    x = R.uniform(-13, 13); y = Y1 + R.uniform(4.5, 14)
    if abs(x) > 1.9 or y > Y1 + 10: put(R.choice(palms + broads), (x, y, 0), (0, 0, R.uniform(0, 6)), R.uniform(1.0, 2.6))
# coconut palms beyond the garden
def coconut(seed):
    q = random.Random(seed); h = q.uniform(6.5, 9.5); bend = q.uniform(-1.2, 1.2); P = [(bend * (i / 14) ** 2, .4 * math.sin(i / 5), h * i / 14) for i in range(15)]; tr = tube(P, [.17 - .006 * i + .012 * (i % 2) for i in range(15)], 10); parts = []
    for i in range(24):
        v, f = frond(34, q.uniform(2.6, 3.5), q.uniform(.55, .75), q.uniform(.9, 1.75)); m = Matrix.Translation(P[-1]) @ Matrix.Rotation(i * 2.4, 4, "Z") @ Matrix.Rotation(q.uniform(-.7, .45), 4, "Y"); parts.append(([m @ p for p in v], f))
    return mesh("trunk", *tr, "walnut"), mesh("crown", *join(parts), "leaf")
nuts = [coconut(i) for i in range(3)]
spots = [(s * R.uniform(15, 27), Y0 + k * 3.1 + R.uniform(-1, 1)) for s in (-1, 1) for k in range(19)] + [(x + R.uniform(-1, 1), Y1 + R.uniform(13, 26)) for x in range(-24, 25, 3) if abs(x) > 2]
for x, y in spots:
    a = R.uniform(0, 6); k = R.uniform(.8, 1.15)
    for me in R.choice(nuts): put(me, (x, y, -.1), (0, 0, a), k)
plane("terrace", -9, 9, Y1 + .3, Y1 + 4.3, -.02, "floor")

# late sun through the garden side
light("SUN", (0, 0, 20), 13, (1, .66, .36), None, angle=.018).rotation_euler = Vector((-.40, -.74, -.44)).to_track_quat("-Z", "Y").to_euler()
w = D.worlds.new("sky"); S.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); out = nt.nodes.new("ShaderNodeOutputWorld"); bg = nt.nodes.new("ShaderNodeBackground"); rp = nt.nodes.new("ShaderNodeValToRGB"); tc = nt.nodes.new("ShaderNodeTexCoord"); sx = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(tc.outputs["Generated"], sx.inputs[0]); nt.links.new(sx.outputs[2], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0]); bg.inputs[1].default_value = 1.9
e = rp.color_ramp.elements; e[0].position, e[0].color = 0, (1.0, .56, .24, 1); e[1].position, e[1].color = .75, (.30, .40, .56, 1); m_ = e.new(.22); m_.color = (1.0, .72, .46, 1)

if float(os.environ.get("HAZE", "0")):
    hz = Mat("haze"); vo = hz.add("VolumeScatter", Color=(1, .9, .78, 1), Density=float(os.environ["HAZE"]), Anisotropy=.55); hz.t.links.new(vo.outputs[0], hz.out.inputs[1]); M["haze"] = hz.m; put(box("haze", 2 * WALL - .4, Y1 - Y0 - .4, H - .1, "haze", 0), (0, (Y0 + Y1) / 2, .02)); S.cycles.volume_bounces = 0

# ---------------------------------------------------------------- camera
tall = H_PX > W; cam = D.cameras.new("cam"); C = D.objects.new("cam", cam); root.objects.link(C); S.camera = C
cam.sensor_fit = "VERTICAL"; cam.sensor_height = 24; cam.lens = 23 if tall else 25; cam.clip_end = 300; cam.dof.use_dof = True; cam.dof.aperture_fstop = 3.2; cam.dof.focus_distance = 7
def shot(i):
    p = i / (FRAMES - 1); y = -4.6 + p * (Y1 + 3.4); sway = math.sin(p * math.pi * 2) * .42; rise = math.sin(p * math.pi) ** 1.4 * 1.15
    C.location = (sway, y, 1.72 + rise); aim = Vector((sway * .35, y + 9, (3.05 if not tall else 3.15) + rise * .3)); aim.z += (2.1 - aim.z) * max(0, (p - .72) / .28) ** 1.5; C.rotation_euler = (aim - C.location).to_track_quat("-Z", "Y").to_euler()
    for f in fans: f.rotation_euler.z = p * 9

# ---------------------------------------------------------------- render
S.render.engine = "CYCLES"; cy = S.cycles; prefs = bpy.context.preferences.addons["cycles"].preferences; got = None
for kind in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = kind; prefs.get_devices(); use = [d for d in prefs.devices if d.type == kind]
        if use:
            for d in prefs.devices: d.use = d.type == kind
            got = kind; break
    except Exception as ex: print("no", kind, ex)
cy.device = "GPU" if got else "CPU"; print("DEVICE", got)
cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_use_gpu = True; cy.max_bounces = 7; cy.diffuse_bounces = 4; cy.glossy_bounces = 3; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_light_tree = True
S.render.use_persistent_data = True; S.render.resolution_x, S.render.resolution_y = W, H_PX; S.render.image_settings.file_format = "PNG"; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = float(os.environ.get("EXPO", ".3"))
os.makedirs(OUT, exist_ok=True); import subprocess, time
def heat():
    try: return int(subprocess.run(["nvidia-smi", "--query-gpu=temperature.gpu", "--format=csv,noheader"], capture_output=True, text=True).stdout)
    except Exception: return 0
VIEWS = dict(  # page headers: camera, target, lens, focus distance, f-stop
    menu=((-1.15, -1.75, 1.62), (-3.0, 2.6, 1.02), 32, 1.9, 1.6), about=((-1.6, 9.2, 1.15), (3.4, 15.2, 5.6), 19, 7, 5.6), visit=((1.2, Y1 - 9.5, 1.75), (-.4, Y1 + 4, 2.35), 26, 9, 4.0),
    partner=((1.35, 12.9, 1.28), (2.95, 14.75, .74), 42, 2.3, 1.4), faq=((-6.2, 15.0, 1.5), (-9.6, 21.5, 1.25), 26, 5, 2.8))
if os.environ.get("VIEWS"):
    for name in os.environ["VIEWS"].split(","):
        at, to, lens_, near, stop = VIEWS[name]; C.location = at; C.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); cam.lens = lens_; cam.dof.focus_distance = near; cam.dof.aperture_fstop = stop
        S.render.filepath = os.path.join(OUT, name + ".png"); bpy.ops.render.render(write_still=True); print("VIEW", name, flush=True)
    picks = []
for i in picks:
    path = os.path.join(OUT, f"{i:03d}.png")
    if os.path.exists(path): continue
    t0 = time.time(); shot(i); S.render.filepath = path; bpy.ops.render.render(write_still=True); print("FRAME", i, round(time.time() - t0, 1), "s", flush=True)
    time.sleep(float(os.environ.get("REST", "0")))
    while float(os.environ.get("REST", "0")) and heat() > 66: time.sleep(5)

if os.environ.get("BLEND"): bpy.ops.wm.save_as_mainfile(filepath=os.environ["BLEND"], compress=True)
