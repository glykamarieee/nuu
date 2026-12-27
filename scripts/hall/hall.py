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
H, X = 8.0, 5.1
ROWS_Y = (-1.0, 6.4, 13.8)                                     # three pairs of columns, and one more at the far end
WALL, Y0, Y1 = 10.4, -12.0, 24.5
D = bpy.data
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); TEX = os.path.join(ROOT, "renders", "tex")   # filled by textures.mjs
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

def scan(name, tex, scale, tint=(1, 1, 1), rough=(.3, .6), bump=.3, dist=.002, contrast=1.0, **k):
    """A photographed CC0 surface at real size, slid about so that no two objects share the same patch."""
    m = Mat(name); v = m.add("Mapping", Vector=m.add("TexCoord").outputs["Object"], Scale=(scale,) * 3); o = m.add("ObjectInfo").outputs["Random"]
    m.put(v, "Location", m.add("CombineXYZ", X=m.math("MULTIPLY", o, 17.0), Y=m.math("MULTIPLY", o, 31.0), Z=m.math("MULTIPLY", o, 7.0)).outputs[0])
    def pic(kind, data):
        im = D.images.load(os.path.join(TEX, f"{tex}_{kind}.jpg"), check_existing=True); im.colorspace_settings.name = "Non-Color" if data else "sRGB"
        return m.add("TexImage", {"image": im, "projection": "BOX", "projection_blend": .2}, Vector=v.outputs[0]).outputs[0]
    raw = pic("col", False); im = D.images[f"{tex}_col.jpg"]; px = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(px); mean = (px.reshape(-1, 4)[::97, :3] ** 2.2).mean(0)          # keep the grain, set the colour ourselves
    col = m.add("VectorMath", {"operation": "MULTIPLY"}, i0=raw, i1=tuple(float(t / max(a, .004)) for t, a in zip(tint, mean))).outputs[0]; flat = (*tint, 1); col = m.add("MixRGB", None, Fac=contrast, Color1=flat, Color2=col).outputs[0]; ro = m.add("MapRange", Value=pic("rough", True), i3=rough[0], i4=rough[1]).outputs[0]
    return m, col, ro, m.bump(ro, bump, dist)
def real(*a, **k):
    ex = {q: k.pop(q) for q in list(k) if q[0].isupper()}; m, col, ro, nor = scan(*a, **k); m.bsdf(Base_Color=col, Roughness=ro, Normal=nor, **ex); return m.m

def bamboo():
    m = Mat("bamboo"); a = m.add("Attribute", {"attribute_name": "pole"}); sep = m.add("SeparateColor", Color=a.outputs["Color"]).outputs
    rnd, along, seed, turn = sep[0], sep[1], sep[2], a.outputs["Alpha"]     # colour pick, metres along the pole / 4, joint offset, how far round the pole
    metres = m.math("MULTIPLY", along, 4.0)
    base = m.ramp(rnd, [(0, (.17, .095, .042)), (.1, (.33, .19, .078)), (.34, (.52, .325, .135)), (.62, (.64, .43, .19)), (.88, (.74, .54, .27)), (1, (.52, .46, .29))])
    vec = lambda x, y: m.add("CombineXYZ", X=x, Y=y, Z=m.math("MULTIPLY", seed, 57.0)).outputs[0]; pick = m.math("MULTIPLY", rnd, 91.0)
    stain = m.add("TexNoise", Vector=vec(m.math("ADD", pick, turn), m.math("MULTIPLY", metres, .9)), Scale=1.5, Detail=4.0, Roughness=.6).outputs[0]
    fibre = m.add("TexNoise", Vector=vec(m.math("ADD", pick, m.math("MULTIPLY", turn, 34.0)), m.math("MULTIPLY", metres, 1.3)), Scale=1.0, Detail=5.0, Roughness=.65).outputs[0]
    nick = m.add("TexNoise", Vector=vec(m.math("ADD", pick, m.math("MULTIPLY", turn, 9.0)), m.math("MULTIPLY", metres, 14.0)), Scale=1.0, Detail=2.0).outputs[0]
    col = m.mul(base, m.ramp(stain, [(.28, (.56, .47, .37)), (.5, (1, 1, 1)), (.76, (1.0, .92, .78))]))
    col = m.mul(col, m.ramp(fibre, [(.3, (.66, .58, .48)), (.5, (.95, .93, .9)), (.68, (1, 1, 1))])); col = m.mul(col, m.ramp(nick, [(.24, (.6, .5, .4)), (.34, (1, 1, 1))]))
    # joints 34 to 56 cm apart: a dark hairline, a pale dusty band under it, and a slight shoulder
    gap = m.math("ADD", .34, m.math("MULTIPLY", seed, .22)); f = m.math("FRACT", m.math("ADD", m.math("DIVIDE", metres, gap), m.math("MULTIPLY", seed, 13.0))); d = m.math("SUBTRACT", f, .5)
    up = m.math("ADD", d, .5); col = m.mul(col, m.ramp(up, [(.40, (1, 1, 1)), (.47, (1.0, .98, .94)), (.492, (1.0, .97, .9)), (.4985, (.34, .22, .13)), (.503, (.4, .27, .17)), (.512, (.9, .84, .74)), (.6, (1, 1, 1))]))
    height = m.ramp(up, [(.46, (.45,) * 3), (.488, (.9,) * 3), (.498, (.3,) * 3), (.506, (1,) * 3), (.53, (.5,) * 3)]); height = m.math("ADD", height, m.math("MULTIPLY", fibre, .22))
    m.bsdf(Base_Color=col, Roughness=m.ramp(stain, [(.3, (.66,) * 3), (.7, (.4,) * 3)]), Normal=m.bump(height, .75, .006), Coat_Weight=.1, Coat_Roughness=.3)
    return m.m

def wood(name, dark, light, scale=1.0, rough=.36):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; o = m.add("ObjectInfo").outputs["Random"]
    v = m.add("Mapping", Vector=co, Scale=(2.2 * scale, 26 * scale, 26 * scale)); m.put(v, "Location", m.add("CombineXYZ", X=m.math("MULTIPLY", o, 40.0)).outputs[0])
    n = m.add("TexNoise", Vector=v.outputs[0], Scale=1.0, Detail=6.0, Distortion=.7).outputs[0]
    m.bsdf(Base_Color=m.ramp(n, [(.28, dark), (.7, light)]), Roughness=rough, Normal=m.bump(n, .12, .003), Coat_Weight=.15, Coat_Roughness=.2); return m.m

def stone():
    m, col, ro, nor = scan("floor", "smooth_concrete_floor", .42, (.50, .43, .345), (.16, .38), .10, .0008, .45); co = m.add("TexCoord").outputs["Object"]
    b = m.add("TexBrick", {"offset": 0.0, "squash": 1.0}, Vector=co, Color1=(.93, .93, .93, 1), Color2=(1, 1, 1, 1), Mortar=(.5, .46, .42, 1), Scale=1.0, Mortar_Size=.0025, Brick_Width=1.2, Row_Height=1.2)
    wear = m.add("TexNoise", Vector=co, Scale=.55, Detail=6.0, Roughness=.6).outputs[0]; ro = m.math("ADD", ro, m.math("MULTIPLY", m.math("SUBTRACT", wear, .5), .3))      # polished paths and duller corners
    m.bsdf(Base_Color=m.mul(m.mul(col, b.outputs[0]), m.ramp(wear, [(.3, (.86, .84, .8)), (.65, (1, 1, 1))])), Roughness=ro, Normal=nor, Coat_Weight=.25, Coat_Roughness=.16); return m.m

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
    col = m.ramp(m.math("ADD", m.math("MULTIPLY", o, .5), m.math("MULTIPLY", n, .5)), [(.2, (.012, .036, .010)), (.55, (.032, .082, .018)), (.85, (.085, .135, .030))])
    a = m.add("BsdfPrincipled", None, Base_Color=col, Roughness=.34, Normal=m.bump(m.add("TexWave", {"bands_direction": "X"}, Vector=m.add("TexCoord").outputs["Object"], Scale=9.0, Distortion=1.5).outputs[1], .25, .006), Coat_Weight=.15, Coat_Roughness=.2); tr = m.add("BsdfTranslucent", Color=m.mul(col, (1, 1, .45, 1)))
    mx = m.add("MixShader", None, i0=.4, i1=a.outputs[0], i2=tr.outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); return m.m
def glass():
    m = Mat("glass"); fr = m.math("MINIMUM", m.math("MULTIPLY", m.add("LayerWeight", Blend=.12).outputs[0], .6), .22)
    mx = m.add("MixShader", None, i0=fr, i1=m.add("BsdfTransparent", Color=(.96, .98, .96, 1)).outputs[0], i2=m.add("BsdfGlossy", Color=(1, 1, 1, 1), Roughness=.01).outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); return m.m
def pastry():
    m = Mat("pastry"); co = m.add("TexCoord").outputs["Object"]; n = m.add("TexNoise", Vector=co, Scale=24.0, Detail=5.0).outputs[0]
    w = m.add("TexWave", {"bands_direction": "X"}, Vector=co, Scale=62.0, Distortion=3.2, Detail=3.0, Detail_Scale=1.4).outputs[1]; k = m.math("ADD", m.math("MULTIPLY", n, .62), m.math("MULTIPLY", w, .38))      # thin baked layers
    m.bsdf(Base_Color=m.ramp(k, [(.18, (.33, .125, .028)), (.45, (.50, .215, .052)), (.66, (.64, .32, .09)), (.88, (.76, .47, .18))]), Roughness=.34, Normal=m.bump(k, .55, .004), Coat_Weight=.45, Coat_Roughness=.16, Subsurface_Weight=.08, Subsurface_Radius=(.012, .005, .002)); return m.m
def soft(name, color, rough=.4, size=60.0, depth=.3, coat=0.0):
    m = Mat(name); n = m.add("TexNoise", Vector=m.add("TexCoord").outputs["Object"], Scale=size, Detail=4.0).outputs[0]
    m.bsdf(Base_Color=m.mul((*color, 1), m.ramp(n, [(.3, (.8, .76, .72)), (.62, (1, 1, 1))])), Roughness=rough, Normal=m.bump(n, depth, .003), Subsurface_Weight=.25, Subsurface_Radius=(.01, .006, .004), Coat_Weight=coat, Coat_Roughness=.08); return m.m
def clear():
    """Real refracting glass that still lets light through to what stands behind it."""
    m = Mat("clear"); g = m.add("BsdfPrincipled", None, Base_Color=(.97, .99, .98, 1), Roughness=.0, IOR=1.45, Transmission_Weight=1.0); lp = m.add("LightPath").outputs
    mx = m.add("MixShader", None, i0=m.math("MAXIMUM", lp["Is Shadow Ray"], lp["Is Diffuse Ray"]), i1=g.outputs[0], i2=m.add("BsdfTransparent", Color=(.93, .96, .94, 1)).outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); return m.m
def poured():
    """Strawberry, milk and matcha, bleeding into each other."""
    m = Mat("poured"); co = m.add("TexCoord").outputs["Object"]; z = m.add("SeparateXYZ", Vector=co).outputs[2]; n = m.add("TexNoise", Vector=m.add("Mapping", Vector=co, Scale=(38, 38, 15)).outputs[0], Scale=1.0, Detail=5.0, Distortion=1.2).outputs[0]
    h = m.math("ADD", m.math("MULTIPLY", z, 10.6), m.math("MULTIPLY", m.math("SUBTRACT", n, .5), .42))
    m.bsdf(Base_Color=m.ramp(h, [(.05, (.40, .012, .016)), (.27, (.56, .045, .045)), (.36, (.80, .50, .44)), (.47, (.82, .76, .64)), (.56, (.72, .72, .50)), (.68, (.27, .38, .06)), (.95, (.17, .28, .035))]), Roughness=.25, Subsurface_Weight=.2, Subsurface_Radius=(.01, .01, .006)); return m.m
def crema():
    m = Mat("crema"); co = m.add("TexCoord").outputs["Object"]; x = m.add("SeparateXYZ", Vector=co).outputs; r = m.add("VectorMath", {"operation": "LENGTH"}, i0=m.add("CombineXYZ", X=x[0], Y=x[1]).outputs[0]).outputs[1]
    n = m.add("TexNoise", Vector=co, Scale=60.0, Detail=3.0).outputs[0]; w = m.math("SINE", m.math("ADD", m.math("MULTIPLY", m.math("ADD", x[1], m.math("MULTIPLY", m.math("ABSOLUTE", x[0]), 1.1)), 560.0), m.math("MULTIPLY", n, 2.0)))
    leaf_ = m.math("MULTIPLY", m.math("GREATER_THAN", w, .1), m.math("LESS_THAN", m.math("ADD", r, m.math("MULTIPLY", n, .006)), .027)); m.bsdf(Base_Color=m.add("MixRGB", None, Fac=leaf_, Color1=(.36, .15, .045, 1), Color2=(.84, .70, .50, 1)).outputs[0], Roughness=.3, Coat_Weight=.3, Coat_Roughness=.1); return m.m

M = dict(bamboo=bamboo(), oak=wood("oak", (.13, .05, .018), (.30, .13, .048)), walnut=wood("walnut", (.09, .038, .015), (.2, .09, .036)), top=real("table", "sapele_veneer", 1.15, (.27, .118, .05), (.2, .42), .15, .0006, 1.0, Coat_Weight=.2, Coat_Roughness=.12),
    floor=stone(), woven=woven(), cane=cane(), leaf=leaf(), glass=glass(), pastry=pastry(), linen=real("linen", "rough_linen", 3.2, (.64, .56, .45), (.8, .98), .5, .002, Sheen_Weight=.25), plaster=real("plaster", "brushed_concrete_2", .5, (.60, .515, .41), (.5, .8), .25, .002),
    white=plain("white", (.8, .77, .7), .35), ceramic=plain("ceramic", (.84, .8, .72), .18), coffee=plain("coffee", (.12, .045, .014), .2), dark=plain("bronze", (.05, .033, .022), .35, Metallic=.6),
    seam=plain("seam", (.13, .06, .02), .6), pot=plain("pot", (.32, .13, .055), .7), soil=plain("soil", (.03, .018, .01), 1), grass=plain("grass", (.045, .09, .02), 1), core=plain("core", (.05, .022, .007), 1),
    lamp=glow("lamp", (1, .72, .4), 60), strip=glow("strip", (1, .56, .22), 11), pebble=plain("pebble", (.42, .30, .20), .85), candle=glow("candle", (1, .6, .24), 16), case2=glow("case2", (1, .93, .84), .9), case=glow("case", (1, .66, .34), 1.3), clear=clear(), poured=poured(), crema=crema(),
    edge=plain("edge", (.42, .62, .52), .12, Coat_Weight=.6), cream=soft("cream", (.86, .80, .70), .45, 40, .25), berry=soft("berry", (.55, .02, .025), .2, 90, .2, .8), rose=soft("rose", (.80, .42, .40)), ube=soft("ube", (.30, .16, .42)), sponge=soft("sponge", (.74, .50, .24), .7, 160, .7),
    choc=soft("choc", (.055, .02, .009), .2, 30, .1, .7), nut=soft("nut", (.80, .62, .38), .55), pista=soft("pista", (.38, .43, .09), .7, 200, .8), flan=soft("flan", (.78, .44, .12), .2, 20, .05, .8), caramel=plain("caramel", (.30, .085, .012), .08, Coat_Weight=1.0), brass=plain("brass", (.62, .42, .18), .28, Metallic=1.0),
    ice=plain("ice cube", (.92, .95, .95), .08, Transmission_Weight=.55, IOR=1.31), ink=plain("ink", (.88, .86, .80), .5))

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

prof = lambda z: .78 + 3.35 * (z / H) ** 1.95
GROW = None                                                       # set by BUILD: how much of a pole stands so far
def column(seed):
    """Long slim poles in three tiers. Each tier tucks in behind the top of the one below, so the seam is a thin dark line."""
    q = random.Random(seed); V, F, C, dark = [], [], [], []; NS, NR = 8, 12
    for tier, (z0, z1) in enumerate(((.0, 2.5), (2.36, 5.0), (4.86, H + .05))):
        rad = .0315; count = int(2 * math.pi * prof(z1) / (rad * 1.93)); inn = -.036 * tier
        for i in range(count):
            a = 2 * math.pi * (i + q.uniform(-.16, .16)) / count; r0 = rad * q.uniform(.72, 1.2); rnd = min(1, max(0, q.gauss(.56, .21))); seed_ = q.random(); off = inn + q.uniform(-.013, .009); lo = z0; hi = z1 + q.gauss(0, .013); lean = q.uniform(-.016, .016); wob = q.uniform(0, 6.3); bow = q.uniform(.003, .011); part = GROW(tier, seed_) if GROW else 1
            if part < .015: continue
            base = len(V); length = 0; last = None
            for s in range(NR):
                t = part * s / (NR - 1); z = lo + (hi - lo) * t; r = prof(max(z, 0)) + off + bow * math.sin(wob + t * 5); aa = a + lean * t + .005 * math.sin(wob + t * 4); p = Vector((r * math.cos(aa), r * math.sin(aa), z))
                if last: length += (p - last).length
                last = p; dr = (prof(z + .05) - prof(max(z - .05, 0))) / .1; T = Vector((dr * math.cos(aa), dr * math.sin(aa), 1)).normalized(); B = Vector((-math.sin(aa), math.cos(aa), 0)); N = B.cross(T); rr = r0 * (1.08 - .18 * t)
                for k in range(NS):
                    th = math.pi + 2 * math.pi * k / NS; V.append(p + (N * math.cos(th) + B * math.sin(th)) * rr); C.append((rnd, length / 4, seed_, k / NS))
            for s in range(NR - 1): F += [(base + s * NS + k, base + s * NS + (k + 1) % NS, base + (s + 1) * NS + (k + 1) % NS, base + (s + 1) * NS + k) for k in range(NS)]
            dark += [len(F), len(F) + 1]; F += [tuple(base + k for k in range(NS))[::-1], tuple(base + (NR - 1) * NS + k for k in range(NS))]
    me = mesh("column", V, F, "bamboo"); me.materials.append(M["core"]); at = me.color_attributes.new("pole", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.asarray(C, np.float32).ravel())
    for i in dark: me.polygons[i].material_index = 1                                  # the cut ends are hollow and dark
    return me
cols = [column(i + 1) for i in range(7)]
core = lathe("core", [(prof(H * i / 20) - .125, H * i / 20) for i in range(21)], "core", 64)
ring = lathe("plinth", [(.80, 0), (1.15, 0), (1.17, .02), (1.16, .08), (1.12, .11), (.78, .12)], "pebble", 72)

def light(kind, loc, energy, color=(1, .7, .4), aim=None, **k):
    l = D.lights.new(kind.lower(), kind); l.energy = energy; l.color = color
    for a, b in k.items(): setattr(l, a, b)
    o = D.objects.new(kind, l); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    root.objects.link(o); return o

spot_can = lathe("can", [(0, .0), (.05, .0), (.055, .012), (.055, .13), (.03, .15), (0, .15)], "white", 24); lens = lathe("lens", [(0, -.002), (.04, -.002)], "lamp", 20); up_can = lathe("uplight", [(0, .075), (.045, .075), (.055, .06), (.055, 0)], "dark", 20)
for i, (x, y) in enumerate([(s * X, y) for y in ROWS_Y for s in (-1, 1)] + [(0, 20.6)]):
    a = R.uniform(0, 6.28); put(cols[i], (x, y, 0), (0, 0, a)); put(core, (x, y, 0)); put(ring, (x, y, 0))
    for k in range(5):
        t = a + k * 2 * math.pi / 5; c, q = math.cos(t), math.sin(t); put(up_can, (x + 1.08 * c, y + 1.08 * q, .15))
        light("SPOT", (x + 1.08 * c, y + 1.08 * q, .25), 72, (1, .62, .30), (x + 1.42 * c, y + 1.42 * q, 5), spot_size=1.5, spot_blend=.95, shadow_soft_size=.05)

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
    while y <= Y1 + .1: put(box("post", .16, .13, H, "oak"), (s * WALL, y, 0)); y += 2.05
for x in (-WALL, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, WALL): put(box("post", .13, .16, H, "oak"), (x, Y1, 0))
put(box("lintel", 2 * WALL, .3, .36, "oak"), (0, Y1, 3.3))
for a, b in ((-WALL, WALL),): put(mesh("pane", [(a, Y1, .05), (b, Y1, .05), (b, Y1, 3.3), (a, Y1, 3.3)], [(0, 1, 2, 3)], "glass", False))
put(mesh("pane", [(-WALL, Y1, 3.6), (WALL, Y1, 3.6), (WALL, Y1, H), (-WALL, Y1, H)], [(0, 1, 2, 3)], "glass", False))
# rolled bamboo blinds
slat = box("slat", .008, 1.85, .02, "oak", 0)
for s in (-1, 1):
    y = Y0 + 1.025
    while y < Y1:
        drop = R.choice((1.4, 2.2, 3.0, 3.6))
        for k in range(int(drop / .034)): put(slat, (s * (WALL - .17), y, H - .05 - k * .034), (0, R.uniform(-.3, .3), 0))
        y += 2.05

# ceiling fans, air vents and spotlights
fan_v = []; blade = [(.12, -.05, 0), (.3, -.1, .012), (.78, -.075, .02), (.84, -.02, .018), (.8, .055, .0), (.3, .07, -.014), (.12, .05, -.008)]
fan = mesh("fan", [tuple(Matrix.Rotation(k * 2.0944, 3, "Z") @ Vector(p)) for k in range(3) for p in blade], [tuple(range(k * 7, k * 7 + 7)) for k in range(3)], "white", False)
hub = lathe("hub", [(0, -.07), (.09, -.07), (.13, -.03), (.13, .06), (.03, .09), (.03, .48), (0, .48)], "white", 32); vent = lathe("vent", [(0, .0), (.2, .0), (.21, -.02), (.25, -.02), (.26, .01), (.33, .01), (.34, -.02), (.43, -.03), (.46, 0)], "white", 56)
fans = []
for y in (-4.6, 2.7, 10.1, 17):
    fans.append(put(fan, (0, y, H - .5), (0, 0, R.uniform(0, 6)))); put(hub, (0, y, H - .5)); put(vent, (0, y + 2.6, H - .015))
for y in ROWS_Y:
    for x, dy in ((-.8, -2.6), (.8, -2.6), (-.8, 2.2), (.8, 2.2)):
        put(spot_can, (x, y + dy, H - .18)); put(lens, (x, y + dy, H - .181)); light("SPOT", (x, y + dy, H - .2), 620, (1, .74, .47), (x * 4.6, y - dy * .1, 3.4), spot_size=1.35, spot_blend=.8, shadow_soft_size=.04)
    for x in (-7.8, 7.8): put(lens, (x, y + 3.6, H - .02)); light("SPOT", (x, y + 3.6, H - .1), 260, (1, .76, .5), (x, y + 3.6, 0), spot_size=1.5, spot_blend=.8, shadow_soft_size=.05)
light("SPOT", (1.5, 15.7, 4.2), 60, (1, .8, .58), (1.05, 16.35, .7), spot_size=.7, spot_blend=1, shadow_soft_size=.12)
for y in (4.2, 7, 9.8, 12.6, 16.6): light("SPOT", (0, y, H - .1), 230, (1, .78, .54), (0, y, 0), spot_size=1.1, spot_blend=1, shadow_soft_size=.05)

SHELL = {o.name for o in root.objects}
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
def pillow(w=.44, t=.15, n=18):
    v, f = [], []
    for side in (1, -1):
        for i in range(n + 1):
            for j in range(n + 1):
                a, b = i / n * 2 - 1, j / n * 2 - 1; e = max(0, (1 - a ** 4) * (1 - b ** 4)) ** .5; pull = 1 - .07 * (1 - abs(a)) * abs(b) ** 3; pull2 = 1 - .07 * (1 - abs(b)) * abs(a) ** 3
                v.append((a * w / 2 * pull, side * t / 2 * e * (1 + .06 * math.sin(a * 5 + b * 3)), b * w / 2 * pull2 + w / 2))
        o = (n + 1) ** 2 * (side < 0); f += [((o + i * (n + 1) + j), (o + (i + 1) * (n + 1) + j), (o + (i + 1) * (n + 1) + j + 1), (o + i * (n + 1) + j + 1))[::-side] for i in range(n) for j in range(n)]
    return mesh("pillow", v, f, "linen")
PIL = pillow()
cup = lathe("cup", [(0, .012), (.022, .012), (.034, .03), (.041, .062), (.043, .066), (.039, .063), (.031, .03), (0, .02)], "ceramic", 36); saucer = lathe("saucer", [(0, .004), (.035, .003), (.07, .014), (.073, .017), (.035, .008), (0, .009)], "ceramic", 40); brew = lathe("brew", [(0, .0565), (.0375, .0565)], "crema", 30); dish = lathe("dish", [(0, .004), (.06, .003), (.11, .016), (.114, .02), (.06, .009), (0, .01)], "ceramic", 48)
votive = lathe("votive", [(0, .0), (.03, 0), (.034, .07), (.031, .07), (.028, .01)], "ceramic", 28); flame = lathe("flame", [(0, .085), (.007, .06), (0, .05)], "candle", 10)
def croissant():
    v, f, n, k = [], [], 40, 14
    for i in range(n):
        t = i / (n - 1) * 2 - 1; ang = t * 1.25; w = max(.002, .034 * (1 - abs(t) ** 2.1)) * (1 + .17 * abs(math.sin(t * 9.5))); cx, cy = .075 * math.sin(ang), .075 * (1 - math.cos(ang)); 
        for j in range(k): b = j / k * 2 * math.pi; v.append((cx + w * math.cos(b) * math.sin(ang) * -1, cy + w * math.cos(b) * math.cos(ang), .028 + w * .82 * math.sin(b)))
    for i in range(n - 1): f += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    return mesh("croissant", v, f, "pastry")
def group(name, parts):
    c = D.collections.new(name)
    for me, *a in parts: put(me, *a, coll=c)
    return c
ball = lambda name, r, mat, n=16: lathe(name, [(max(0, r * math.sin(math.pi * i / 10)), r - r * math.cos(math.pi * i / 10)) for i in range(11)], mat, n)
def swirl(name, r, h, mat, n=40, turns=5):
    pr = [(r * (1 - i / 14) ** .8, h * i / 14) for i in range(15)]; v = [(rr * (1 + .13 * math.cos(turns * 2 * math.pi * k / n + z / h * 3)) * math.cos(2 * math.pi * k / n), rr * (1 + .13 * math.cos(turns * 2 * math.pi * k / n + z / h * 3)) * math.sin(2 * math.pi * k / n), z) for rr, z in pr for k in range(n)]
    return mesh(name, v, [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(14) for i in range(n)], mat)
def cake(name, a, b, top):
    layer = lambda z0, z1, mat, r=.035: lathe(name + mat, [(0, z0), (r - .001, z0), (r, z0 + .002), (r, z1 - .002), (r - .002, z1), (0, z1)], mat, 40)
    P = [(lathe("card", [(0, 0), (.04, 0), (.041, .0015), (0, .002)], "white", 40),), (layer(.002, .014, a),), (layer(.014, .021, "cream", .0353),), (layer(.021, .033, a),), (layer(.033, .040, "cream", .0353),), (layer(.040, .052, b),)]
    dab = swirl(name + "dab", .0085, .012, "cream"); P += [(dab, (.024 * math.cos(k * math.pi / 3), .024 * math.sin(k * math.pi / 3), .052)) for k in range(6)]; P.append((ball(name + "top", .010, top), (0, 0, .051))); return group(name, P)
def danish():
    b = box("danish base", .105, .105, .026, "pastry", .012); rim = croissant_rope(); return group("danish", [(b,)] + [(rim, (0, 0, .018), (0, 0, k * math.pi / 2)) for k in range(4)] + [(box("flan", .05, .05, .03, "flan", .006), (0, 0, .024)), (box("caramel", .049, .049, .004, "caramel", .0018), (0, 0, .0535))])
def croissant_rope(): return mesh("rope", *tube([(-.048 + .096 * i / 20, .044, .004 * math.sin(i / 20 * math.pi)) for i in range(21)], [.012 + .0025 * abs(math.sin(i * .9)) for i in range(21)], 12), "pastry")
def crombo(name, scatter):
    q = random.Random(name); ring_ = lathe(name, [(0, 0), (.036, 0), (.044, .012), (.044, .024), (.036, .036), (0, .038)], "pastry", 40); gl = lathe(name + "glaze", [(.0445, .021), (.0445, .026), (.037, .0375), (.02, .0405), (0, .041)], "choc", 40)
    bit = lathe("bit", [(0, 0), (.0055, .0006), (.0058, .0012), (0, .0018)], scatter, 9) if scatter == "nut" else ball("crumb", .0019, scatter, 6); P = [(ring_,), (gl,)]
    for _ in range(26 if scatter == "nut" else 60): a, d = q.uniform(0, 6.3), .031 * q.random() ** .5; P.append((bit, (d * math.cos(a), d * math.sin(a), .0405 - .2 * max(0, d - .02)), (q.uniform(-.4, .4), q.uniform(-.4, .4), a), (1.25, .8, 1) if scatter == "nut" else 1))
    return group(name, P)
SWEET = [cake("berry cake", "sponge", "rose", "berry"), cake("ube cake", "ube", "ube", "berry"), cake("choc cake", "choc", "choc", "choc")]; DAN = danish(); CROM = [crombo("almond", "nut"), crombo("pistachio", "pista")]
def drop(k, loc, rz=0, scale=1):
    if isinstance(k, bpy.types.Collection): inst(k, loc, rz); return
    put(k, loc, (0, 0, rz), scale)
def lettering(text, r, z, size, slope=0.0):
    """The cafe's name, wrapped round a glass."""
    c = D.curves.new("letters", "FONT"); c.body = text; c.size = size; c.align_x = "CENTER"; c.font = D.fonts.load(os.path.join(ROOT, "assets", "fonts", "nuu-display.otf")); c.resolution_u = 4; o = D.objects.new("letters", c); root.objects.link(o); bpy.context.view_layer.update()
    me = D.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); D.objects.remove(o); me.materials.clear(); me.materials.append(M["ink"])
    for v in me.vertices: a, h = v.co.x / r - math.pi / 2, z + v.co.y; rr = r - slope * (h - z); v.co = (rr * math.cos(a), rr * math.sin(a), h)
    return me
def matcha():
    g = [(0, 0), (.040, 0), (.0425, .003), (.0425, .008), (.0350, .102), (.0338, .103), (.0330, .102), (.0402, .012), (.038, .009), (0, .009)]; at = lambda z: .0400 - .0072 * (z - .012) / .09
    P = [(lathe("tumbler", g, "glass", 64),), (lathe("drink", [(0, .0095), (.0375, .0097), (.0396, .0125), (at(.084), .084), (0, .084)], "poured", 64),), (lettering("NÚU", .0394, .050, .017, .08),)]; q = random.Random(4)
    for k in range(6): a = k * 1.05; P.append((box("cube", .015, .015, .014, "ice", .003), (.017 * math.cos(a), .017 * math.sin(a), .077 + .004 * (k % 2)), (q.uniform(-.5, .5), q.uniform(-.5, .5), a)))
    return group("matcha", P)
MAT = matcha(); napkin = box("napkin", .11, .15, .007, "linen", .003)
fork = mesh("fork", *join([tube([(0, -.075, .004), (0, -.02, .003), (0, .03, .006), (0, .05, .004)], [.0035, .0022, .0018, .0055], 8)] + [tube([(x, .05, .004), (x, .062, .003), (x, .083, .006)], [.0016, .0013, .0008], 6) for x in (-.0055, -.0018, .0018, .0055)]), "brass")
bun = lathe("bun", [(0, .0), (.036, .0), (.046, .014), (.045, .032), (.033, .05), (.014, .058), (0, .059)], "pastry", 28); cro = croissant(); CH, TB = chair(), table()
def inst(c, loc, rz=0):
    o = D.objects.new(c.name, None); o.instance_type = "COLLECTION"; o.instance_collection = c; o.location = loc; o.rotation_euler = (0, 0, rz); root.objects.link(o); return o
STEAM = []
def setting(x, y, n=3):
    inst(TB, (x, y, 0), R.uniform(0, 6)); a = R.uniform(0, 6)
    for k in range(n): t = a + k * 2 * math.pi / n + R.uniform(-.12, .12); d = R.uniform(.64, .78); inst(CH, (x + d * math.cos(t), y + d * math.sin(t), 0), t + math.pi / 2 + R.uniform(-.18, .18) * .6)   # the open front of the chair looks at the table
    for k in range(n - 1): t = a + k * 2 * math.pi / n; p = (x + .27 * math.cos(t), y + .27 * math.sin(t), .752); [put(o, p) for o in (saucer, cup, brew)]
    t = a + (4.71 if n == 4 else 4.19); p = (x + .24 * math.cos(t), y + .24 * math.sin(t), .752); put(dish, p); drop(R.choice([cro, DAN, *SWEET, *CROM]), (p[0], p[1], p[2] + .008), R.uniform(0, 6)); put(votive, (x, y, .752)); put(flame, (x, y, .752))
for y in (4.4, 7.2, 10.0, 12.8):
    for s in (-1, 1): setting(s * 1.95, y + R.uniform(-.1, .1), 4)
def hero(x, y):
    inst(TB, (x, y, 0), .5)
    for t in (.62, 2.05, 3.75, 5.3): d = .72; inst(CH, (x + d * math.cos(t), y + d * math.sin(t), 0), t + math.pi / 2 + .06)
    T_ = .752; spot = lambda a, b: (x + a, y + b, T_)
    inst(MAT, spot(-.135, -.05), -.42); put(saucer, spot(.12, -.13), (0, 0, 0), 1.08); put(cup, spot(.12, -.13), (0, 0, 0), 1.08); put(brew, spot(.12, -.13), (0, 0, .5), 1.08)
    put(dish, spot(-.03, .17), (0, 0, 0), 1.0); put(cro, (x - .03, y + .155, T_ + .008), (0, 0, .5), 1.25); put(dish, spot(.235, .10), (0, 0, 0), .9); inst(SWEET[0], (x + .235, y + .10, T_ + .008), .3)
    put(napkin, spot(-.25, .13), (0, 0, .5)); put(fork, (x - .25, y + .13, T_ + .008), (0, 0, .42)); put(votive, spot(.05, .02)); put(flame, spot(.05, .02))
    for k in range(14): put(ball(f"crumb{k}", .0011 + .0012 * R.random(), "pastry", 6), (x - .03 + R.gauss(0, .06), y + .09 + R.gauss(0, .035), T_))
    m = Mat("steam"); co = m.add("TexCoord").outputs["UV"]; mp = m.add("Mapping", Vector=co, Scale=(2.6, 2.2, 1)); n = m.add("TexNoise", Vector=mp.outputs[0], Scale=1.6, Detail=3.0, Distortion=1.6).outputs[0]; u = m.add("SeparateXYZ", Vector=co).outputs
    fall = m.math("MULTIPLY", m.math("SUBTRACT", 1.0, m.math("ABSOLUTE", m.math("SUBTRACT", m.math("MULTIPLY", u[0], 2.0), 1.0))), m.math("MULTIPLY", m.math("SUBTRACT", 1.0, u[1]), m.math("MINIMUM", m.math("MULTIPLY", u[1], 6.0), 1.0)))
    fac = m.math("MULTIPLY", m.math("MAXIMUM", m.math("SUBTRACT", n, .46), 0.0), m.math("MULTIPLY", fall, 1.5)); mx = m.add("MixShader", None, i0=fac, i1=m.add("BsdfTransparent").outputs[0], i2=m.add("Emission", Color=(1, .9, .78, 1), Strength=.55).outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); M["steam"] = m.m
    st = put(mesh("steam", [(-.045, 0, 0), (.045, 0, 0), (.045, 0, .17), (-.045, 0, .17)], [(0, 1, 2, 3)], "steam", False, [(0, 0), (1, 0), (1, 1), (0, 1)]), (x + .12, y - .13, T_ + .062)); STEAM.append((st, mp))
hero(1.05, 16.35); setting(-2.0, 16.2, 4)
for s in (-1, 1):
    for y in (-3.4, 1.4, 4.0, 6.6, 9.2, 11.8, 16.6, 19.4): setting(s * R.uniform(7.7, 8.0), y, 4)
    for y0, L in ((.9, 3.9), (8.2, 3.9), (15.6, 3.2)):                          # low cement seats between the columns, lit from below
        put(box("seat", .62, L, .44, "plaster", .012), (s * 4.55, y0 + L / 2, .06)); put(box("under", .5, L - .06, .02, "strip", 0), (s * 4.55, y0 + L / 2, .035))
    y = -10
    while y < Y1 - 3: put(box("bench", .6, 3.4, .36, "plaster", .02), (s * 9.85, y + 1.7, .06)); put(box("pad", .58, 3.36, .1, "linen", .04), (s * 9.85, y + 1.7, .42)); [put(PIL, (s * 10.02, y + 1.7 + g + R.uniform(-.12, .12), .5), (R.uniform(-.06, .06), s * -.0, s * -math.pi / 2 + R.uniform(-.25, .25))).__setattr__("rotation_euler", (s * 0 - .22, 0, s * -math.pi / 2 + R.uniform(-.22, .22))) for g in (-1.15, .1, 1.2)]; y += 3.6

# the pastry islands in the middle of the room, and two along the sides
def island(x, y, L, D, h=.78, rz=0, fill=True, tall=.34):
    M4 = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, "Z"); at = lambda a, b, c: tuple(M4 @ Vector((a, b, c))); ro = (0, 0, rz)
    put(box("body", L, D, h, "plaster", .012), at(0, 0, .07), ro); put(box("glow", L - .06, D - .06, .025, "strip", 0), at(0, 0, .04), ro); z = h + .07
    q, w, t = L / 2 - .02, D / 2 - .02, z + tall; P = lambda pts: put(mesh("pane", [at(*p) for p in pts], [(0, 1, 2, 3)], "glass", False))
    P([(-q, -w, z), (q, -w, z), (q, -w, t), (-q, -w, t)]); P([(-q, w, z), (q, w, z), (q, w, t), (-q, w, t)]); P([(-q, -w, z), (-q, w, z), (-q, w, t), (-q, -w, t)]); P([(q, -w, z), (q, w, z), (q, w, t), (q, -w, t)]); P([(-q, -w, t), (q, -w, t), (q, w, t), (-q, w, t)])
    for b in (-w, w): put(box("rail", L - .03, .009, .009, "edge", 0), at(0, b, t - .005), ro)
    for a in (-q, q):
        put(box("rail", .009, D - .03, .009, "edge", 0), at(a, 0, t - .005), ro)
        for b in (-w, w): put(box("rail", .009, .009, tall, "edge", 0), at(a, b, z), ro)
    for k in (-1, 1): put(box("rail", .006, D - .04, tall, "glass", 0), at(k * L / 6, 0, z), ro)
    put(box("tube", L - .1, .014, .01, "case", 0), at(0, w - .03, t - .02), ro)
    n = int(L / .42)
    for k in range(n):
        a = (k - (n - 1) / 2) * (L - .1) / n; put(box("tray", (L - .1) / n - .05, D - .22, .014, "tray", .003), at(a, 0, z + .004), ro); [put(box("side", *d_, .05, "tray", .003), at(a + dx, dy, z + .004), ro) for d_, dx, dy in (((.014, D - .22), ((L - .1) / n - .05) / 2, 0), ((.014, D - .22), -((L - .1) / n - .05) / 2, 0), (((L - .1) / n - .05, .014), 0, (D - .22) / 2), (((L - .1) / n - .05, .014), 0, -(D - .22) / 2))]; put(box("paper", (L - .1) / n - .09, D - .27, .004, "paper", 0), at(a, 0, z + .018), ro)
        if fill:
            kind = (cro, SWEET[0], CROM[0], DAN, SWEET[1], bun, CROM[1], SWEET[2])[(k * 3 + int(abs(y) * 3)) % 8]
            for i in (-1, 1):
                for j in range(-2, 3):
                    if R.random() < .93: drop(kind, at(a + i * .078, j * (D - .34) / 4, z + .022), rz + R.uniform(-.2, .2) + (.35 if kind is cro else 0), R.uniform(.92, 1.06))
M["tray"] = wood("tray", (.34, .19, .075), (.58, .37, .17), 1.2, .45); M["paper"] = plain("paper", (.78, .74, .66), .8)
island(0, -2.7, 4.2, .85); island(0, -.55, 3.4, .8, .8)
for s in (-1, 1): put(box("fridge", 1.12, .74, .82, "white", .02), (s * .6, 1.15, .02)); put(box("lid", 1.1, .72, .04, "ceramic", .01), (s * .6, 1.15, .84)); put(box("ice", .98, .58, .012, "case2", 0), (s * .6, 1.15, .885)); [drop(SWEET[(i + j + (s > 0)) % 3], (s * .6 - .40 + i * .1, .94 + j * .105, .898), R.uniform(0, 6)) for i in range(9) for j in range(5)]; [put(box("frost", *b, .16, "edge", 0), (s * .6 + dx, 1.15 + dy, .88)) for b, dx, dy in (((1.1, .012), 0, .35), ((1.1, .012), 0, -.35), ((.012, .7), .545, 0), ((.012, .7), -.545, 0))]
for s in (-1, 1): island(s * 3.75, -4.3, 3.3, .8, .8, math.pi / 2 - s * .13)

# plants
ROOM = {o.name for o in root.objects} - SHELL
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
SWAY = []; pot = lathe("pot", [(0, 0), (.2, 0), (.27, .42), (.285, .46), (.255, .46), (.24, .4), (0, .4)], "pot", 44)
for x, y in [(s * 9.2, y) for y in (-6, 2.7, 10.1, 17.6) for s in (-1, 1)] + [(-2.6, 21.8), (2.6, 21.8)]: put(pot, (x, y, 0)); SWAY.append(put(R.choice(palms), (x, y, .38), (0, 0, R.uniform(0, 6)), R.uniform(.72, .9)))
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

# blue hour outside, garden lights among the plants
for s in (-1, 1):
    for y in range(-9, 25, 4): light("POINT", (s * (WALL + 1.5), y, .5), 26, (1, .66, .36), shadow_soft_size=.12)
for x in (-7, -2.4, 2.4, 7): light("POINT", (x, Y1 + 3.6, .6), 34, (1, .66, .36), shadow_soft_size=.12)
w = D.worlds.new("sky"); S.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); out = nt.nodes.new("ShaderNodeOutputWorld"); bg = nt.nodes.new("ShaderNodeBackground"); en = nt.nodes.new("ShaderNodeTexEnvironment"); mp = nt.nodes.new("ShaderNodeMapping"); tc = nt.nodes.new("ShaderNodeTexCoord"); hs = nt.nodes.new("ShaderNodeHueSaturation")
en.image = D.images.load(os.path.join(TEX, "sky.hdr")); mp.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("TURN", "270")))); hs.inputs["Saturation"].default_value = 1.25
nt.links.new(tc.outputs["Generated"], mp.inputs[0]); nt.links.new(mp.outputs[0], en.inputs[0]); nt.links.new(en.outputs[0], hs.inputs["Color"]); nt.links.new(hs.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0]); bg.inputs[1].default_value = float(os.environ.get("SKY", "0.55"))

if float(os.environ.get("HAZE", ".006")):
    hz = Mat("haze"); vo = hz.add("VolumeScatter", Color=(1, .9, .78, 1), Density=float(os.environ.get("HAZE", ".006")), Anisotropy=.62); hz.t.links.new(vo.outputs[0], hz.out.inputs[1]); M["haze"] = hz.m; put(box("haze", 2 * WALL - .4, Y1 - Y0 - .4, H - .1, "haze", 0), (0, (Y0 + Y1) / 2, .02)); S.cycles.volume_bounces = 0

# ---------------------------------------------------------------- camera
tall = H_PX > W; cam = D.cameras.new("cam"); C = D.objects.new("cam", cam); root.objects.link(C); S.camera = C
cam.sensor_fit = "VERTICAL"; cam.sensor_height = 24; cam.lens = 24 if tall else 25; cam.clip_end = 300; cam.dof.use_dof = True; cam.dof.aperture_fstop = 3.2; cam.dof.focus_distance = 7
KEYS = [  # progress, camera, target, focus distance, f-stop: from the upper floor, over the counters, down to a table
    (0, (0, -9.3, 5.05), (0, 8, 2.35), 9, 6), (.2, (0, -7.4, 4.85), (0, 8.4, 2.2), 8, 5), (.45, (.05, -.6, 3.15), (0, 12, 2.0), 8, 4), (.7, (.02, 7.4, 1.72), (.05, 17, 2.1), 6, 3.2), (.86, (.0, 12.0, 1.5), (.4, 17.4, 1.45), 4, 2.6), (1, (.42, 15.2, 1.16), (1.06, 16.42, .74), 1.4, 2.2)]
def track(p, pick):
    t = np.array([k[0] for k in KEYS]); v = np.array([np.atleast_1d(pick(k)) for k in KEYS], float); m = np.gradient(v, t, axis=0); m[0] *= .6; m[-1] *= .5; i = min(int(np.searchsorted(t, p, "right")) - 1, len(t) - 2); h = t[i + 1] - t[i]; u = (p - t[i]) / h
    return (2 * u ** 3 - 3 * u ** 2 + 1) * v[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * v[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]
def shot(i):
    p = i / (FRAMES - 1); C.location = track(p, lambda k: k[1]); C.rotation_euler = (Vector(track(p, lambda k: k[2])) - C.location).to_track_quat("-Z", "Y").to_euler(); cam.dof.focus_distance = track(p, lambda k: k[3])[0]; cam.dof.aperture_fstop = track(p, lambda k: k[4])[0]
    for f in fans: f.rotation_euler.z = p * 9
    for k, o in enumerate(SWAY): o.rotation_euler.x = .018 * math.sin(p * 11 + k * 1.7); o.rotation_euler.y = .014 * math.sin(p * 8 + k)
    for st, mp_ in STEAM: st.rotation_euler.z = math.atan2(C.location.y - st.location.y, C.location.x - st.location.x) + math.pi / 2; mp_.inputs["Location"].default_value = (p * .8, -p * 5, 0)
if os.environ.get("PINS"):                                                       # where each label sits on screen, frame by frame
    import json
    from bpy_extras.object_utils import world_to_camera_view
    S.render.resolution_x, S.render.resolution_y = W, H_PX; pins = dict(tray=(.9, -2.7, 1.2), bamboo=(3.55, 5.9, 3.3), seat=(-4.4, 10.2, .5)); out = {k: [] for k in pins}
    for i in range(FRAMES):
        shot(i); bpy.context.view_layer.update()
        for k, v in pins.items(): c = world_to_camera_view(S, C, Vector(v)); out[k].append([round(c.x, 4), round(1 - c.y, 4)] if c.z > .3 else None)
    json.dump(out, open(os.environ["PINS"], "w")); picks = []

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
S.render.use_persistent_data = True; S.render.resolution_x, S.render.resolution_y = W, H_PX; S.render.image_settings.file_format = "PNG"; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = float(os.environ.get("EXPO", ".95"))
def bloom(strength=.32):
    """A soft halo round lamps and candles only."""
    g = D.node_groups.new("grade", "CompositorNodeTree"); g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor"); a = g.nodes.new("CompositorNodeRLayers"); b = g.nodes.new("CompositorNodeGlare"); o = g.nodes.new("NodeGroupOutput")
    for k, v in dict(Type="Bloom", Quality="High", Threshold=2.2, Smoothness=.4, Strength=strength, Size=.45, Saturation=.9).items():
        try: b.inputs[k].default_value = v
        except Exception as ex: print("GLARE", k, ex)
    g.links.new(a.outputs["Image"], b.inputs["Image"]); g.links.new(b.outputs[0], o.inputs[0]); S.compositing_node_group = g; S.render.use_compositing = True
bloom(float(os.environ.get("BLOOM", ".32")))
os.makedirs(OUT, exist_ok=True); import shutil, subprocess, time
def heat():
    try: return int(subprocess.run(["nvidia-smi", "--query-gpu=temperature.gpu", "--format=csv,noheader"], capture_output=True, text=True).stdout)
    except Exception: return 0
VIEWS = dict(  # page pictures: camera, target, lens, focus distance, f-stop
    about=((-1.3, 2.4, 1.2), (3.2, 8.6, 6.4), 20, 7, 5.6), visit=((-6.4, 2.2, 1.6), (-9.0, 12, 1.7), 24, 6, 3.2), partner=((-.2, 5.6, 1.3), (1.95, 7.3, .74), 40, 2.7, 1.8),
    upstairs=((0, -9.3, 5.05), (0, 8, 2.6), 21, 9, 8), night=((0, -9.3, 5.05), (0, 8, 2.9), 23, 9, 8))
if os.environ.get("VIEWS"):
    for name in os.environ["VIEWS"].split(","):
        at, to, lens_, near, stop = VIEWS[name]; C.location = at; C.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); cam.lens = lens_; cam.dof.focus_distance = near; cam.dof.aperture_fstop = stop
        S.render.filepath = os.path.join(OUT, name + ".png"); bpy.ops.render.render(write_still=True); print("VIEW", name, flush=True)
    picks = []
if os.environ.get("BUILD"):                                                      # the About page: the hall raises its own columns, then the lights and tables arrive
    smooth = lambda t: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, t)))
    now = [0.0]; GROW = lambda tier, a: smooth((now[0] - tier * .27 - a * .13) / .30); fresh = core.copy(); inside = [o for o in root.objects if o.data == core]; stand = {o.name: cols.index(o.data) for o in root.objects if o.type == "MESH" and o.data in cols}
    def raise_():
        news = [column(k + 1) for k in range(7)]; old = set()
        for n_, k in stand.items(): old.add(D.objects[n_].data); D.objects[n_].data = news[k]
        top_ = min(8.0, max(0, (now[0] - .36) / .62 * 8)); me = fresh if top_ > 7.95 else lathe("core", [(prof(top_ * k / 20) - .125, top_ * k / 20) for k in range(21)], "core", 64)
        for o in inside: o.data = me; o.hide_render = top_ < .1
        for m_ in old: D.meshes.remove(m_)
    lamps = [(o, o.data.energy) for o in root.objects if o.type == "LIGHT" and o.name in SHELL]; room = [o for o in root.objects if o.name in ROOM]; LAST = 36
    cam.lens = float(os.environ.get("LENS", "19")); cam.dof.use_dof = False; C.location = (0, 1.3, 1.55); C.rotation_euler = (Vector((0, 12, float(os.environ.get("AIM", "4.2")))) - C.location).to_track_quat("-Z", "Y").to_euler()
    for i in ([int(a) for a in os.environ["PICK"].split(",")] if os.environ.get("PICK") else range(LAST + 1)):
        path = os.path.join(OUT, f"{i:02d}.png")
        if os.path.exists(path): continue
        G = min(1.02, i / (LAST - 4) * 1.02); on = smooth((i - LAST * .62) / (LAST * .36))
        now[0] = G; raise_()
        for o, e in lamps: o.data.energy = e * (.06 + .94 * on)
        for o in room: o.hide_render = i < LAST
        t0 = time.time(); S.render.filepath = path; bpy.ops.render.render(write_still=True); print("FRAME", i, round(time.time() - t0, 1), flush=True)
    picks = []
if os.environ.get("TABLE"):                                                      # one long table laid with the menu, food on the left and drinks on the right
    import json
    exec(open(os.path.join(HERE, "food.py"), encoding="utf8").read(), globals()); by = {d["id"]: d for d in json.load(open(os.path.join(ROOT, "renders", "drinks.json"), encoding="utf8"))}; ty = 1.9; q = random.Random(11)
    bpy.context.view_layer.update()
    gone = []
    for o in list(root.objects):                                                    # clear the pastry counters that stand here
        b = [o.matrix_world @ Vector(v) for v in o.bound_box]; mid = sum(b, Vector()) / 8
        if o.type != "LIGHT" and abs(mid.x) < 3.3 and -.6 < mid.y < 3.95 and mid.z < 2 and max(v.x for v in b) - min(v.x for v in b) < 6 and max(v.y for v in b) - min(v.y for v in b) < 6 and o is not C: gone.append(o)
    for o in gone: root.objects.unlink(o)
    for k in range(4): put(box("plank", 3.7, .212, .05, "top", .005), (q.uniform(-.02, .02), ty - .33 + k * .215, .70))
    for s in (-1, 1): put(box("trestle", .07, .7, .7, "walnut", .01), (s * 1.5, ty, 0))
    put(box("board", .74, .20, .028, "walnut", .006), (.66, ty + .13, .75))
    for i, x, y in (("the-garden-blt", -1.10, -.17), ("shrimp-aglio-e-olio-pasta-with-ukoy", -.79, -.21), ("bacon-eggs-benedict", -.475, -.18), ("feta-melon-garden", -.165, -.22), ("classic-club-sandwich", -.94, .13), ("salmon-eggs-benedict", -.62, .12), ("tomato-meatball-bolognese-pasta-with-puto-cheese", -.30, .11)): inst(plated(i), (x, ty + y, .7505), 0)
    for i, x, y, z in (("matcha-strawberry-latte", .16, -.19, 0), ("green-grape-ade", .335, -.23, 0), ("cappuccino", .535, -.20, 0), ("ube-latte", .735, -.23, 0), ("caramel-macchiato", .905, -.19, 0), ("citron-tea", 1.10, -.21, 0), ("java-chip-frappe", .385, .13, .028), ("mango-yogurt-smoothie", .525, .12, .028), ("strawberry-shake", .665, .14, .028), ("lemon-ade", .80, .12, .028), ("premium-matcha-latte", .94, .13, .028)):
        o = inst(drink(by[i]), (x, ty + y, .7505 + z), -x * .35)
        o.scale = (1.22,) * 3
    for x, y, rz in ((.02, .13, .4), (.09, .22, 1.9), (-.03, .25, -.6)): put(cro, (x, ty + y, .755), (0, 0, rz), 1.25)
    light("AREA", (-1.6, ty + .9, 2.2), 26, (1, .80, .58), (-.3, ty, .8), size=.7); light("AREA", (1.5, ty + 1.0, 2.0), 22, (1, .74, .50), (.6, ty, .8), size=.5); light("AREA", (0, ty - 1.9, 2.3), 14, (1, .90, .78), (0, ty, .8), size=1.2)
    C.location = (0, ty - 1.72, 1.36); C.rotation_euler = (Vector((0, ty + .10, 1.0)) - C.location).to_track_quat("-Z", "Y").to_euler(); cam.lens = float(os.environ.get("LENS", "44")); cam.dof.focus_distance = 1.72; cam.dof.aperture_fstop = 2.4
    S.render.filepath = os.path.join(OUT, "table.png"); bpy.ops.render.render(write_still=True); print("VIEW table", flush=True); picks = []
if os.environ.get("PLAN"):                                                       # the hall from above, sliced open at head height like an architect's plan
    cam.type = "ORTHO"; cam.sensor_fit = "AUTO"; cam.ortho_scale = max(Y1 - Y0 + 3, (2 * WALL + 3) * W / H_PX); cam.dof.use_dof = False; cam.clip_start = 40 - 2.35
    C.location = (0, (Y0 + Y1) / 2, 40); C.rotation_euler = (0, 0, math.pi / 2); S.view_settings.exposure = float(os.environ.get("EXPO", "1"))
    cut = [glow(f"cut{k}", c, .42) for k, c in enumerate(((.62, .38, .16), (.50, .29, .11), (.70, .46, .21)))]
    def disc(r, z, mat, n): return lathe(f"d{len(D.meshes)}", [(0, z), (r, z)], mat, n, False)
    M.update({f"cut{k}": c for k, c in enumerate(cut) if c}); caps = [disc(.052, 2.33, f"cut{k}", 14) for k in range(3)]
    for x, y in [(s * X, y) for y in ROWS_Y for s in (-1, 1)] + [(0, 20.6)]:             # the cut poles, end on
        for r in np.arange(0, 1.0, .118):
            for j in range(max(1, int(2 * math.pi * r / .118))): a = 2 * math.pi * j / max(1, int(2 * math.pi * r / .118)) + r * 9; put(caps[(j * 7 + int(r * 90)) % 3], (x + r * math.cos(a), y + r * math.sin(a), 0))
    S.render.filepath = os.path.join(OUT, "plan.png"); print("PLAN", Y0, Y1, WALL, cam.ortho_scale, flush=True); bpy.ops.render.render(write_still=True); picks = []
if os.environ.get("DEPTH"):                                                      # how far away everything is, so the site can move the camera between two frames
    import json
    cy.samples = 1; cy.use_denoising = False; cam.dof.use_dof = False; S.view_layers[0].use_pass_z = True; S.render.image_settings.file_format = "OPEN_EXR"; S.render.image_settings.color_depth = "32"
    g = D.node_groups.new("far", "CompositorNodeTree"); g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor"); a = g.nodes.new("CompositorNodeRLayers"); o = g.nodes.new("NodeGroupOutput"); g.links.new(a.outputs["Depth"], o.inputs[0]); S.compositing_node_group = g
    cams = []
    for i in picks:
        shot(i); bpy.context.view_layer.update(); exr = os.path.join(OUT, "z.exr"); S.render.filepath = exr; bpy.ops.render.render(write_still=True)
        im = D.images.load(exr); im.colorspace_settings.name = "Non-Color"; px = np.empty(W * H_PX * 4, np.float32); im.pixels.foreach_get(px); D.images.remove(im); inv = 1 / np.maximum(px.reshape(H_PX, W, 4)[::-1, :, 0], .05); top_ = float(np.percentile(inv, 99.9)) * 1.02      # nearness, brightest is closest
        (np.clip(inv / top_, 0, 1) ** .5 * 255 + .5).astype(np.uint8).tofile(os.path.join(OUT, f"{i:03d}.gray")); q = C.matrix_world.to_quaternion(); cams.append([round(v, 5) for v in (*C.location, q.x, q.y, q.z, q.w, top_)])
    json.dump(cams, open(os.path.join(OUT, "cams.json"), "w")); print("DEPTH", len(cams), flush=True); picks = []
if os.environ.get("PATCH"):                                                      # redo only the part of finished frames (PATCH=folder) round the fourth chair
    from bpy_extras.object_utils import world_to_camera_view
    def pixels(f): im = D.images.load(f); im.colorspace_settings.name = "Non-Color"; px = np.empty(W * H_PX * 4, np.float32); im.pixels.foreach_get(px); D.images.remove(im); return px.reshape(H_PX, W, 4)
    for i in picks:
        path = os.path.join(OUT, f"{i:03d}.png")
        if os.path.exists(path): continue
        t0 = time.time(); shot(i); bpy.context.view_layer.update(); cx, cy_ = 1.05 + .72 * math.cos(5.3), 16.35 + .72 * math.sin(5.3)
        P = [world_to_camera_view(S, C, Vector((cx + a, cy_ + b, z))) for a in (-.48, .48) for b in (-.48, .48) for z in (-.5, .86)]; whole = any(p.z < .15 for p in P); pad = 26
        x0, x1, y0, y1 = [0, W, 0, H_PX] if whole else [int(min(p.x for p in P) * W) - pad, int(max(p.x for p in P) * W) + pad, int(min(p.y for p in P) * H_PX) - pad, int(max(p.y for p in P) * H_PX) + pad]
        x0, x1, y0, y1 = max(0, x0), min(W, x1), max(0, y0), min(H_PX, y1); old = os.path.join(os.environ["PATCH"], f"{i:03d}.png")
        if x1 - x0 < 8 or y1 - y0 < 8: shutil.copy(old, path); print("SAME", i, flush=True); continue
        if (x1 - x0) * (y1 - y0) > .55 * W * H_PX: x0, x1, y0, y1 = 0, W, 0, H_PX
        S.render.use_border = True; S.render.use_crop_to_border = False; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = x0 / W, x1 / W, y0 / H_PX, y1 / H_PX
        S.render.filepath = path + ".part.png"; bpy.ops.render.render(write_still=True)
        if (x0, x1, y0, y1) != (0, W, 0, H_PX):
            u, v = np.arange(W)[None, :], np.arange(H_PX)[:, None]; far = 1e6; edge = np.minimum(np.minimum(u - x0 if x0 else far, x1 - 1 - u if x1 < W else far), np.minimum(v - y0 if y0 else far, y1 - 1 - v if y1 < H_PX else far)); k = np.clip((edge - 3) / 20, 0, 1)[..., None]
            a_, b_ = pixels(old), pixels(path + ".part.png"); rim = (k[..., 0] > 0) & (k[..., 0] < 1); print("RIM", i, round(float(np.abs(a_ - b_)[rim][:, :3].mean()) * 255, 2)); mixd = a_ * (1 - k) + b_ * k; mixd[..., 3] = 1
            im = D.images.new("mix", W, H_PX); im.colorspace_settings.name = "Non-Color"; im.pixels.foreach_set(mixd.astype(np.float32).ravel()); im.filepath_raw = path; im.file_format = "PNG"; im.save(); D.images.remove(im); os.remove(path + ".part.png")
        else: os.replace(path + ".part.png", path)
        print("FRAME", i, (x1 - x0, y1 - y0), round(time.time() - t0, 1), "s", flush=True); time.sleep(float(os.environ.get("REST", "0")))
        while float(os.environ.get("REST", "0")) and heat() > 66: time.sleep(5)
    picks = []
for i in picks:
    path = os.path.join(OUT, f"{i:03d}.png")
    if os.path.exists(path): continue
    t0 = time.time(); shot(i); S.render.filepath = path; bpy.ops.render.render(write_still=True); print("FRAME", i, round(time.time() - t0, 1), "s", flush=True)
    time.sleep(float(os.environ.get("REST", "0")))
    while float(os.environ.get("REST", "0")) and heat() > 66: time.sleep(5)

if os.environ.get("BLEND"):
    S.frame_start, S.frame_end = 1, FRAMES
    for i in range(FRAMES):
        shot(i); [C.keyframe_insert(d, frame=i + 1) for d in ("location", "rotation_euler")]
    S.frame_set(1); S.render.filepath = "//hall-still.png"; bpy.ops.wm.save_as_mainfile(filepath=os.environ["BLEND"], compress=True)
