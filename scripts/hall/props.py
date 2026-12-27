"""Loose props for the site: bamboo poles for the page transition, wooden trays and tongs.

blender -b --factory-startup -P props.py -- OUT_DIR poles|tray|oak|tongs ...
"""
import bpy, math, os, random, sys
import numpy as np
argv = sys.argv[sys.argv.index("--") + 1:]; OUT, WHAT = os.path.abspath(argv[0]), argv[1:]
os.makedirs(OUT, exist_ok=True); D = bpy.data

def reset(w, h, half, samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.get_devices()
    for d in p.devices: d.use = d.type == "OPTIX"
    S.cycles.device = "GPU"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"
    S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = w, h; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"
    S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"
    c = D.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = half * 2; c.sensor_fit = "VERTICAL" if h > w else "HORIZONTAL"; o = D.objects.new("c", c); S.collection.objects.link(o); S.camera = o; o.location = (0, 0, 10)
    S.world = D.worlds.new("w"); S.world.use_nodes = True; S.world.node_tree.nodes["Background"].inputs[0].default_value = (1, .93, .84, 1); S.world.node_tree.nodes["Background"].inputs[1].default_value = .42
    return S
def area(S, loc, size, power, color, aim=(0, 0, 0)):
    from mathutils import Vector
    l = D.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color; o = D.objects.new("a", l); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o)

class N:                                                                     # small helper around a node tree
    def __init__(s, name): s.m = D.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.out = s.t.nodes.new("ShaderNodeOutputMaterial")
    def add(s, kind, props=None, **ins):
        n = s.t.nodes.new("ShaderNode" + kind); [setattr(n, k, v) for k, v in (props or {}).items()]
        for k, v in ins.items():
            q = n.inputs[int(k[1:])] if k[0] == "i" and k[1:].isdigit() else n.inputs[k.replace("_", " ")]
            s.t.links.new(v, q) if isinstance(v, bpy.types.NodeSocket) else setattr(q, "default_value", v)
        return n
    def math(s, op, a, b=0.0): return s.add("Math", {"operation": op}, i0=a, i1=b).outputs[0]
    def ramp(s, f, stops):
        n = s.add("ValToRGB", Fac=f); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = (*c, 1) if hasattr(c, "__len__") else (c, c, c, 1)
        return n.outputs[0]
    def mul(s, a, b): return s.add("MixRGB", {"blend_type": "MULTIPLY"}, Fac=1.0, Color1=a, Color2=b).outputs[0]
    def bsdf(s, **k): n = s.add("BsdfPrincipled", None, **k); s.t.links.new(n.outputs[0], s.out.inputs[0]); return n
def obj(S, name, v, f, mat, smooth=True):
    me = D.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.materials.append(mat); me.shade_smooth() if smooth else None; o = D.objects.new(name, me); S.collection.objects.link(o); return o

def bamboo(tone, seed):
    """Dried bamboo: fine fibres along the pole, waxy bloom under each joint, sooty scars and freckles."""
    m = N(f"b{seed}"); co = m.add("TexCoord").outputs["Object"]; shift = m.add("Mapping", Vector=co, Location=(seed * 3.7, seed * 11.3, 0)).outputs[0]
    fibre = m.add("TexNoise", Vector=m.add("Mapping", Vector=shift, Scale=(95, 1.6, 95)).outputs[0], Scale=1.0, Detail=7.0, Roughness=.6).outputs[0]
    broad = m.add("TexNoise", Vector=m.add("Mapping", Vector=shift, Scale=(7, .7, 7)).outputs[0], Scale=1.0, Detail=5.0).outputs[0]
    spots = m.add("TexNoise", Vector=m.add("Mapping", Vector=shift, Scale=(38, 17, 38)).outputs[0], Scale=1.0, Detail=3.0).outputs[0]
    a = m.add("Attribute", {"attribute_name": "joint"}).outputs["Fac"]                 # 0 on the joint, rising with distance
    col = m.ramp(broad, [(.25, tuple(c * .72 for c in tone)), (.5, tone), (.78, tuple(min(1, c * 1.22 + .02) for c in tone))])
    col = m.mul(col, m.ramp(fibre, [(.3, (.70, .62, .52)), (.52, (1, 1, 1)), (.8, (1, .97, .9))]))
    col = m.mul(col, m.ramp(spots, [(.27, (.42, .3, .2)), (.36, (1, 1, 1))]))
    col = m.mul(col, m.ramp(a, [(0, (.22, .13, .07)), (.035, (.4, .27, .16)), (.07, (1.0, .97, .9)), (.2, (.93, .9, .85)), (.5, (1, 1, 1))]))
    m.bsdf(Base_Color=col, Roughness=m.ramp(broad, [(.3, .5), (.7, .3)]), Coat_Weight=.35, Coat_Roughness=.22, Normal=m.add("Bump", Height=m.math("ADD", m.math("MULTIPLY", fibre, .5), m.math("MULTIPLY", spots, .3)), Strength=.35, Distance=.006).outputs[0]); return m.m

def poles():
    """Twelve poles side by side. Each sits in its own equal slice so the site can move them one by one."""
    S = reset(1920, 1280, 6, 128); q = random.Random(5); H = 4.0
    tones = [(.62, .40, .17), (.70, .50, .24), (.55, .36, .15), (.66, .49, .22), (.48, .40, .16), (.72, .53, .28), (.60, .38, .16), (.52, .33, .14), (.68, .50, .25), (.57, .43, .17), (.71, .49, .22), (.60, .42, .19)]
    for k in range(12):
        x0 = -5.5 + k; R0 = q.uniform(.475, .497); joints = []; y = -H - q.uniform(.2, 1.2)
        while y < H + 1: joints.append(y); y += q.uniform(1.25, 1.75)
        ys = sorted(set([round(v, 4) for v in np.linspace(-H - .2, H + .2, 260)] + [round(j + d, 4) for j in joints for d in (-.07, -.045, -.03, -.018, -.008, 0, .008, .018, .03, .05, .08)])); n = 72; V, F, A = [], [], []; w = q.uniform(0, 6)
        for y in ys:
            d = min((y - j for j in joints), key=abs); lip = .018 * math.exp(-((d - .028) / .017) ** 2) + .013 * math.exp(-((d + .03) / .02) ** 2) - .022 * math.exp(-(d / .008) ** 2); r = min(.4995, R0 * (1 - .012 * math.cos(min(1, abs(d) / .7) * math.pi)) - .012 + lip); cx = x0 + .004 * math.sin(w + y)
            for i in range(n): t = 2 * math.pi * i / n; V.append((cx + r * math.cos(t), y, r * math.sin(t))); A.append(abs(d))
        for a in range(len(ys) - 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
        o = obj(S, "pole", V, F, bamboo(tones[k], k + 1)); at = o.data.attributes.new("joint", "FLOAT", "POINT"); at.data.foreach_set("value", np.asarray(A, np.float32))
    area(S, (-7, 3, 7), (3, 9), 900, (1, .84, .62)); area(S, (8, -2, 5), (2, 9), 260, (1, .72, .45)); S.view_settings.exposure = .1
    S.render.filepath = os.path.join(OUT, "poles.png"); bpy.ops.render.render(write_still=True)

def oakwood(name, dark, light, seed=0, scale=1.0):
    m = N(name); co = m.add("TexCoord").outputs["Object"]; v = m.add("Mapping", Vector=co, Location=(seed, seed * 2.3, seed), Scale=(1.1 * scale, 9 * scale, 9 * scale)).outputs[0]
    rings = m.add("TexNoise", Vector=v, Scale=1.6, Detail=3.0, Distortion=1.1).outputs[0]; pores = m.add("TexNoise", Vector=m.add("Mapping", Vector=co, Scale=(5 * scale, 170 * scale, 60 * scale)).outputs[0], Scale=1.0, Detail=4.0).outputs[0]
    col = m.mul(m.ramp(rings, [(.28, dark), (.46, tuple((a + b) / 2 for a, b in zip(dark, light))), (.72, light)]), m.ramp(pores, [(.34, (.55, .46, .38)), (.5, (1, 1, 1))]))
    m.bsdf(Base_Color=col, Roughness=.42, Coat_Weight=.2, Coat_Roughness=.3, Normal=m.add("Bump", Height=m.math("ADD", rings, m.math("MULTIPLY", pores, .7)), Strength=.25, Distance=.01).outputs[0]); return m.m
def rounded(w, h, r, n=14):
    p = []
    for cx, cy, a0 in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)): p += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return p
def dish(S, w, h, r, rim, depth, mat):
    """A tray carved from one board: a soft lip, sloping sides and a flat bed."""
    rows = [(0, 0), (0, depth - .02), (.012, depth - .005), (.03, depth), (rim - .03, depth), (rim - .012, depth - .006), (rim, depth - .025), (rim + .05, .06), (rim + .09, .045), (rim + .14, .04)]; V, F, n = [], [], 60
    for inset, z in rows: V += [(x, y, z) for x, y in rounded(w - inset, h - inset, max(.04, r - inset))]
    for a in range(len(rows) - 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
    F.append(tuple((len(rows) - 1) * n + i for i in range(n))); o = obj(S, "dish", V, F, mat); o.data.shade_auto_smooth(angle=.6) if hasattr(o.data, "shade_auto_smooth") else None; return o
def lamp(S): area(S, (-4, 5, 6), (3, 3), 420, (1, .9, .76)); area(S, (5, -3, 6), (4, 4), 110, (1, .8, .6))
def tray():
    S = reset(1600, 640, 5.1); dish(S, 4.9, 1.85, .62, .2, .42, oakwood("walnut", (.10, .042, .016), (.27, .125, .05), 3, .55)); lamp(S)
    S.render.filepath = os.path.join(OUT, "tray.png"); bpy.ops.render.render(write_still=True)
def oak():
    S = reset(440, 440, 1.04); dish(S, 1.0, 1.0, .13, .085, .2, oakwood("oak", (.33, .18, .07), (.62, .40, .19), 8, 1.5)); lamp(S)
    S.render.filepath = os.path.join(OUT, "oak.png"); bpy.ops.render.render(write_still=True)
def tongs():
    """One arm of a pair of wooden tongs. The site mirrors it for the other."""
    S = reset(200, 1000, 2.5); m = oakwood("beech", (.45, .27, .12), (.74, .52, .28), 5, 1.2); V, F, k = [], [], 12; n = 60
    for a in range(n + 1):
        t = a / n; y = 2.35 - 4.7 * t; x = -.03 - .30 * math.sin(math.pi * min(1, t * 1.06)) ** .9; w = .055 + .075 * t ** 1.4 if t < .93 else (.13 * math.sqrt(max(0, 1 - ((t - .93) / .071) ** 2)) + .004)
        for i in range(k): b = 2 * math.pi * i / k; V.append((x + w * math.copysign(abs(math.cos(b)) ** .7, math.cos(b)), y, .06 * math.sin(b)))
    for a in range(n): F += [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for i in range(k)]
    F += [tuple(range(k)), tuple(n * k + i for i in range(k))]; o = obj(S, "arm", V, F, m); o.rotation_euler = (0, 0, 0); lamp(S)
    S.render.filepath = os.path.join(OUT, "tongs.png"); bpy.ops.render.render(write_still=True)
def plate():
    """A stoneware plate seen from above, with the cafe's thin brown edge."""
    S = reset(1000, 1000, 1.08, 128); m = N("glaze"); co = m.add("TexCoord").outputs["Object"]; ln = m.add("VectorMath", {"operation": "LENGTH"}, i0=m.add("Mapping", Vector=co, Scale=(1, 1, 0)).outputs[0]).outputs[1]
    sp = m.add("TexNoise", Vector=co, Scale=60.0, Detail=2.0).outputs[0]; cloud = m.add("TexNoise", Vector=co, Scale=2.5, Detail=4.0).outputs[0]; edge = m.math("ADD", ln, m.math("MULTIPLY", m.math("SUBTRACT", cloud, .5), .03))
    col = m.mul(m.mul(m.ramp(cloud, [(.3, (.70, .64, .54)), (.7, (.82, .77, .68))]), m.ramp(sp, [(.24, (.45, .3, .18)), (.3, (1, 1, 1))])), m.ramp(edge, [(.95, (1, 1, 1)), (.975, (.42, .24, .12))]))
    m.bsdf(Base_Color=col, Roughness=.3, Coat_Weight=.5, Coat_Roughness=.12, Normal=m.add("Bump", Height=cloud, Strength=.15, Distance=.02).outputs[0])
    prof = [(0, .035), (.60, .035), (.66, .04), (.71, .062), (.75, .10), (.79, .125), (.96, .165), (.985, .165), (1.0, .15), (.99, .13), (.7, .02), (0, 0)]; V, F, n = [], [], 160
    for r, z in prof: V += [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    for a in range(len(prof) - 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
    obj(S, "plate", V, F, m.m); area(S, (-4, 4, 3.2), (2, 2), 300, (1, .9, .76)); area(S, (5, -3, 6), (4, 4), 90, (1, .82, .64)); S.view_settings.exposure = .1
    S.render.filepath = os.path.join(OUT, "plate.png"); bpy.ops.render.render(write_still=True)
def peg():
    """A wooden clothes peg from the front."""
    S = reset(120, 400, 1.06); m = oakwood("beech", (.45, .27, .12), (.76, .55, .31), 2, 1.4); w = .17
    for x0, x1, z in ((-w, w, .12), (-w + .012, w - .012, .02)):
        pts = [(x0, -1), (x1, -1), (x1, 1), (x0, 1)]; V = [(x, y, a) for a in (z - .1, z) for x, y in pts]; o = obj(S, "leg", V, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, False); b = o.modifiers.new("b", "BEVEL"); b.width = .025; b.segments = 3
    st = N("steel"); st.bsdf(Base_Color=(.42, .40, .37, 1), Metallic=1.0, Roughness=.32); V, F, k, n = [], [], 10, 220
    for a in range(n + 1):
        t = a / n; ang = t * 2 * math.pi * 5; c = (-w - .03 + 2 * (w + .03) * t, .18 + .05 * math.cos(ang), .15 + .05 * math.sin(ang))
        for i in range(k): b = 2 * math.pi * i / k; V.append((c[0] + .012 * math.cos(b), c[1] + .012 * math.sin(b) * math.cos(ang), c[2] + .012 * math.sin(b) * math.sin(ang)))
    for a in range(n): F += [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for i in range(k)]
    obj(S, "spring", V, F, st.m); lamp(S); S.render.filepath = os.path.join(OUT, "peg.png"); bpy.ops.render.render(write_still=True)
def column():
    """The About page: one of the hall's columns rising pole by pole, tier by tier."""
    S = reset(860, 960, 5, int(os.environ.get("SPP", "40"))); src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hall.py"), encoding="utf8").read(); FR = 48
    src = src[src.index("# ---------------------------------------------------------------- materials"):src.index("cols = [")]
    src = src.replace("bow = q.uniform(.003, .011)\n", "bow = q.uniform(.003, .011); g = GROW(z0, seed_, rnd); hi = lo + (hi - lo) * g\n            if g < .02: continue\n")
    now = [0.0]
    def GROW(z0, a, b): k = 0 if z0 < 1 else 1 if z0 < 4 else 2; t = min(1, max(0, (now[0] - k * .27 - a * .13) / .30)); return t * t * (3 - 2 * t)
    g = dict(bpy=bpy, math=math, os=os, random=random, np=np, D=D, S=S, root=S.collection, R=random.Random(7), H=8.0, X=5.1, GROW=GROW, TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../renders/tex")); from mathutils import Vector, Matrix; g.update(Vector=Vector, Matrix=Matrix); exec(src, g)
    c = S.camera.data; c.type = "PERSP"; c.sensor_fit = "VERTICAL"; c.sensor_height = 24; c.lens = 41; S.camera.location = (0, -19.5, 2.6); S.camera.rotation_euler = (Vector((0, 0, 4.45)) - S.camera.location).to_track_quat("-Z", "Y").to_euler()
    area(S, (-9, -9, 9), (5, 5), 1500, (1, .86, .68), (0, 0, 4)); area(S, (9, -5, 3), (3, 6), 500, (1, .74, .5), (0, 0, 4))
    for x in (-1.5, 0, 1.5):
        l = D.lights.new("up", "SPOT"); l.energy = 420; l.color = (1, .7, .4); l.spot_size = 1.0; l.spot_blend = 1; o = D.objects.new("up", l); o.location = (x * 1.2, -2.6, .1); o.rotation_euler = (Vector((x * .5, -.9, 4)) - o.location).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o)
    S.view_settings.exposure = -.1; col = None
    for i in ([int(a) for a in os.environ["PICK"].split(",")] if os.environ.get("PICK") else range(1, FR)):
        path = os.path.join(OUT, f"column/{i:02d}.png")
        if os.path.exists(path): continue
        now[0] = i / (FR - 1); me = g["column"](1)
        if col: old = col.data; col.data = me; D.meshes.remove(old)
        else: col = D.objects.new("col", me); S.collection.objects.link(col)
        S.render.filepath = path; bpy.ops.render.render(write_still=True)
for w in WHAT: globals()[w](); print("DONE", w, flush=True)
