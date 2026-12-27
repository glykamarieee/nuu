"""Food and drinks for the Menu page. Read by menu.py (one picture each) and hall.py (the long table), which provide the helpers used here."""
import json
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5))
def rich(c, k=1.02): m = sum(c) / 3; return tuple(max(.002, m + (v - m) * k) for v in c)
def spotted(name, base, dots, size=70.0, edge=.62, rough=.4, coat=0.0, depth=.2, sss=.2):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; n = m.add("TexNoise", Vector=co, Scale=size, Detail=4.0).outputs[0]
    m.bsdf(Base_Color=m.ramp(n, [(edge - .14, base), (edge, dots)]), Roughness=rough, Normal=m.bump(n, depth, .002), Coat_Weight=coat, Coat_Roughness=.1, Subsurface_Weight=sss, Subsurface_Radius=(.008, .004, .003)); return m.m
def rings(name, stops, scale=1.0, noise=.0, rough=.3, coat=.4):
    """Colour by distance from the middle: tomato, citrus, cucumber, onion."""
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; r = m.add("VectorMath", {"operation": "LENGTH"}, i0=m.add("Mapping", Vector=co, Scale=(1, 1, 0)).outputs[0]).outputs[1]
    n = m.add("TexNoise", Vector=co, Scale=90.0, Detail=3.0).outputs[0]; k = m.math("ADD", m.math("MULTIPLY", r, scale), m.math("MULTIPLY", m.math("SUBTRACT", n, .5), noise)); col = m.ramp(k, stops)
    m.bsdf(Base_Color=col, Roughness=rough, Coat_Weight=coat, Coat_Roughness=.08, Normal=m.bump(n, .15, .001), Subsurface_Weight=.25, Subsurface_Radius=(.008, .004, .002)); return m.m
def wedges(name, flesh, skin, pith, R_, seg=10):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; x = m.add("SeparateXYZ", Vector=co).outputs; r = m.math("DIVIDE", m.add("VectorMath", {"operation": "LENGTH"}, i0=m.add("CombineXYZ", X=x[0], Y=x[1]).outputs[0]).outputs[1], R_)
    a = m.math("ABSOLUTE", m.math("SINE", m.math("MULTIPLY", m.math("ARCTAN2", x[1], x[0]), seg / 2))); gap = m.math("LESS_THAN", m.math("MULTIPLY", a, r), .07); n = m.add("TexNoise", Vector=co, Scale=260.0).outputs[0]
    base = m.ramp(m.math("ADD", r, m.math("MULTIPLY", m.math("SUBTRACT", n, .5), .02)), [(.05, pith), (.12, flesh), (.80, flesh), (.84, pith), (.91, pith), (.95, skin)]); col = m.add("MixRGB", None, Fac=m.math("MULTIPLY", gap, m.math("LESS_THAN", r, .84)), Color1=base, Color2=(*pith, 1)).outputs[0]
    m.bsdf(Base_Color=col, Roughness=.22, Coat_Weight=.6, Coat_Roughness=.06, Transmission_Weight=.12, Subsurface_Weight=.3, Subsurface_Radius=(.01, .006, .003)); return m.m
def striped(name, stops, scale, axis="X", dist=2.0, rough=.35, coat=.4, bump=.3):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; w = m.add("TexWave", {"bands_direction": axis}, Vector=co, Scale=scale, Distortion=dist, Detail=2.0, Detail_Scale=1.2).outputs[1]
    m.bsdf(Base_Color=m.ramp(w, stops), Roughness=rough, Coat_Weight=coat, Coat_Roughness=.12, Normal=m.bump(w, bump, .0015), Subsurface_Weight=.2, Subsurface_Radius=(.01, .005, .003)); return m.m
def crumbly(name, lo, mid, hi, size=30.0, depth=.6, coat=.0):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; n = m.add("TexNoise", Vector=co, Scale=size, Detail=8.0, Roughness=.62).outputs[0]; v = m.add("TexVoronoi", Vector=co, Scale=size * 3.2).outputs[0]; k = m.math("ADD", m.math("MULTIPLY", n, .75), m.math("MULTIPLY", v, .3))
    m.bsdf(Base_Color=m.ramp(k, [(.34, lo), (.52, mid), (.72, hi)]), Roughness=.6, Normal=m.bump(k, depth, .003), Coat_Weight=coat, Coat_Roughness=.2, Subsurface_Weight=.12, Subsurface_Radius=(.006, .004, .002)); return m.m
def greens(name, a, b):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; n = m.add("TexNoise", Vector=co, Scale=55.0, Detail=4.0).outputs[0]; col = m.ramp(n, [(.3, a), (.7, b)]); p = m.add("BsdfPrincipled", None, Base_Color=col, Roughness=.38, Coat_Weight=.25, Coat_Roughness=.15, Normal=m.bump(n, .4, .002)); t = m.add("BsdfTranslucent", Color=col)
    mx = m.add("MixShader", None, i0=.32, i1=p.outputs[0], i2=t.outputs[0]); m.t.links.new(mx.outputs[0], m.out.inputs[0]); return m.m

def tomato(name, R_, seg):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; x = m.add("SeparateXYZ", Vector=co).outputs; n = m.add("TexNoise", Vector=co, Scale=170.0, Detail=3.0).outputs[0]
    r = m.math("ADD", m.math("DIVIDE", m.add("VectorMath", {"operation": "LENGTH"}, i0=m.add("CombineXYZ", X=x[0], Y=x[1]).outputs[0]).outputs[1], R_), m.math("MULTIPLY", m.math("SUBTRACT", n, .5), .10))
    a = m.math("ABSOLUTE", m.math("SINE", m.math("MULTIPLY", m.math("ARCTAN2", x[1], x[0]), seg / 2))); wall = m.ramp(m.math("ADD", a, m.math("MULTIPLY", m.math("SUBTRACT", n, .5), .3)), [(.30, (0, 0, 0)), (.48, (1, 1, 1))])
    ring = m.ramp(r, [(.27, (0, 0, 0)), (.36, (1, 1, 1)), (.72, (1, 1, 1)), (.79, (0, 0, 0))]); pocket = m.math("MULTIPLY", wall, ring); seeds = m.math("MULTIPLY", pocket, m.math("LESS_THAN", m.add("TexVoronoi", Vector=co, Scale=4.6 / R_).outputs[0], .30))
    flesh = m.ramp(r, [(.0, (.66, .20, .11)), (.25, (.58, .10, .05)), (.80, (.55, .06, .028)), (.93, (.46, .018, .010))]); gel = m.add("MixRGB", None, Fac=pocket, Color1=flesh, Color2=(.42, .050, .012, 1)).outputs[0]
    m.bsdf(Base_Color=m.add("MixRGB", None, Fac=seeds, Color1=gel, Color2=(.72, .44, .17, 1)).outputs[0], Roughness=.24, Coat_Weight=.7, Coat_Roughness=.05, Normal=m.bump(m.math("SUBTRACT", seeds, pocket), .35, .001), Subsurface_Weight=.25, Subsurface_Radius=(.008, .003, .002)); return m.m
def loaf(name):
    m = Mat(name); co = m.add("TexCoord").outputs["Object"]; n = m.add("TexNoise", Vector=co, Scale=46.0, Detail=8.0, Roughness=.62).outputs[0]; v = m.add("TexVoronoi", Vector=co, Scale=210.0).outputs[0]; k = m.math("ADD", m.math("MULTIPLY", n, .7), m.math("MULTIPLY", v, .35))
    e = m.add("Attribute", {"attribute_name": "edge"}).outputs["Fac"]; e = m.math("ADD", e, m.math("MULTIPLY", m.math("SUBTRACT", n, .5), .16)); crumb = m.ramp(k, [(.30, (.40, .22, .08)), (.48, (.72, .52, .28)), (.70, (.84, .68, .44))])
    m.bsdf(Base_Color=m.add("MixRGB", {"blend_type": "MULTIPLY"}, Fac=1.0, Color1=crumb, Color2=m.ramp(e, [(.70, (1, 1, 1)), (.84, (.78, .56, .34)), (.93, (.38, .17, .06)), (1.0, (.22, .085, .025))])).outputs[0], Roughness=.62, Normal=m.bump(k, .9, .003), Subsurface_Weight=.12, Subsurface_Radius=(.006, .004, .002)); return m.m
def edged(me, outline):
    n = len(outline); at = me.attributes.new("edge", "FLOAT", "POINT"); K = [1, 1, .985, .75, .5, .25]
    for i in range(len(me.vertices)): at.data[i].value = K[min(5, i // n)]
    return me
M.update(tomcut=tomato("tomato slice", .0212, 6), chcut=tomato("cherry half", .0112, 3), loaf=loaf("loaf"))
M.update(stone_ware=spotted("stone ware", (.66, .60, .50), (.46, .36, .25), 420.0, .72, .3, .5, .08, .0), clay_edge=plain("clay edge", (.20, .10, .045), .45),
    crust=crumbly("crust", (.16, .055, .014), (.33, .14, .04), (.55, .30, .11), 40), crumb=crumbly("crumb", (.52, .33, .15), (.76, .58, .34), (.86, .72, .50), 46, .9), toast=crumbly("toast", (.34, .15, .04), (.62, .36, .13), (.78, .55, .27), 34, .7),
    eggwhite=soft("egg white", (.86, .84, .78), .22, 30, .15, .5), yolk=soft("yolk", (.90, .36, .02), .16, 20, .03, .9), holland=soft("hollandaise", (.88, .58, .13), .18, 20, .05, .8), creamch=soft("cream cheese", (.86, .82, .74), .4, 50, .35), mayo=soft("mayo", (.88, .80, .58), .2, 20, .05, .7),
    tomskin=plain("tomato skin", (.52, .022, .012), .14, Coat_Weight=.7, Coat_Roughness=.05),
    bacon=striped("bacon", [(.18, (.20, .022, .012)), (.42, (.42, .070, .032)), (.56, (.70, .36, .20)), (.80, (.34, .045, .022))], 21, "X", 5.0, .48, .12, .18), salmon=striped("salmon", [(.0, (.86, .52, .36)), (.10, (.82, .27, .09)), (.9, (.76, .20, .06)), (1, (.86, .50, .34))], 24, "X", 1.2, .25, .6, .1), seared=crumbly("seared", (.30, .09, .02), (.66, .25, .08), (.80, .42, .18), 38, .4, .5),
    ham=rings("ham", [(.0, (.80, .46, .40)), (.5, (.74, .36, .31)), (.86, (.70, .31, .26)), (.95, (.50, .17, .09))], 27.0, .22, .35, .3), cheddar=soft("cheddar", (.86, .40, .035), .3, 30, .08, .3), mozz=soft("mozzarella", (.86, .83, .76), .25, 26, .1, .5), parm=crumbly("parmesan", (.70, .53, .26), (.80, .66, .38), (.86, .76, .52), 60, .5),
    chicken=crumbly("chicken", (.24, .085, .02), (.60, .30, .10), (.80, .54, .28), 26, .5, .35), char=plain("char", (.06, .024, .01), .5), potato=crumbly("potato", (.55, .27, .05), (.80, .52, .15), (.88, .66, .28), 50, .4, .2), leafy=greens("lettuce", (.09, .22, .02), (.30, .48, .08)), basil=greens("basil", (.022, .10, .010), (.07, .21, .025)), herb=greens("herb", (.05, .17, .02), (.16, .34, .05)),
    shrimp=spotted("shrimp", (.88, .50, .33), (.84, .27, .11), 85, .56, .2, .7, .1, .3), garlic=soft("garlic", (.84, .78, .66), .35, 40, .15), onion=rings("onion", [(.0, (.80, .62, .66)), (.80, (.82, .66, .70)), (.93, (.42, .05, .16))], 45.0, .0), jala=plain("jalapeno", (.10, .26, .025), .2, Coat_Weight=.6), jalain=plain("jalapeno in", (.55, .66, .30), .3), seed=plain("seed", (.80, .70, .46), .4),
    noodle=soft("noodle", (.88, .58, .18), .22, 30, .05, .5), pestoed=soft("pesto noodle", (.46, .48, .10), .22, 60, .3, .5), creamy=soft("cream noodle", (.84, .70, .46), .2, 30, .05, .6), puto=soft("puto", (.88, .84, .76), .5, 90, .4), fritter=crumbly("fritter", (.30, .11, .02), (.66, .33, .07), (.84, .54, .18), 44, 1.0, .2), pesto=crumbly("pesto", (.02, .06, .006), (.08, .17, .02), (.24, .32, .06), 80, .8, .5),
    almond=striped("almond", [(.2, (.26, .10, .03)), (.6, (.44, .19, .065)), (.9, (.56, .28, .11))], 48, "X", 7.0, .55, .0, .12), chili=plain("chili", (.62, .015, .008), .12, Coat_Weight=.9), stem=plain("stem", (.12, .22, .04), .5), beef=crumbly("meatball", (.07, .022, .008), (.20, .07, .025), (.34, .14, .05), 44, .8, .5), sauce=spotted("tomato sauce", (.46, .035, .012), (.60, .12, .03), 50, .6, .16, .9), truffled=spotted("truffle cream", (.66, .50, .32), (.12, .07, .04), 130, .66, .2, .7),
    shroom=soft("mushroom", (.74, .62, .48), .5, 40, .25), shroomcap=crumbly("shiitake", (.10, .045, .016), (.24, .12, .05), (.42, .25, .12), 40, .3, .1), gill=plain("gill", (.20, .11, .06), .7), melon=spotted("watermelon", (.72, .055, .045), (.80, .16, .11), 60, .6, .2, .6, .15), rindin=plain("rind in", (.74, .80, .56), .35), rind=plain("rind", (.03, .12, .02), .25, Coat_Weight=.4), feta=crumbly("feta", (.76, .72, .62), (.86, .83, .76), (.90, .88, .83), 60, .8), walnut_=crumbly("candied nut", (.20, .075, .02), (.46, .21, .06), (.66, .36, .12), 60, .8, .6),
    lemon=wedges("lemon", (.88, .68, .10), (.86, .56, .02), (.90, .84, .62), .026), citron=wedges("citron", (.86, .62, .06), (.84, .50, .02), (.90, .83, .58), .026), grapef=wedges("grapefruit", (.80, .17, .10), (.84, .40, .08), (.90, .72, .55), .026, 12), mandar=wedges("mandarin", (.88, .32, .02), (.86, .26, .01), (.90, .66, .34), .026), mango=soft("mango", (.90, .46, .03), .2, 40, .06, .6), avo=rings("avocado", [(.0, (.62, .60, .16)), (.7, (.50, .56, .12)), (.96, (.20, .34, .04))], 30, .1),
    cuke=rings("cucumber", [(.0, (.66, .74, .42)), (.5, (.58, .70, .34)), (.82, (.66, .76, .44)), (.95, (.05, .16, .025))], 52, .08), pepper=plain("green pepper", (.10, .30, .03), .16, Coat_Weight=.7), pickled=plain("pickled onion", (.74, .13, .28), .2, Coat_Weight=.5), pea=soft("pea", (.24, .42, .06), .3), corn=soft("corn", (.90, .55, .05), .2, 40, .1, .5), oil=plain("oil", (.50, .36, .03), .05, Coat_Weight=1.0), tea_ink=plain("tea ink", (.26, .10, .03), .5), whip=soft("whip", (.90, .87, .81), .4, 60, .08))

def slab(name, outline, h, mat, side=None, bevel=.002, wave=0.0, dome=0.0):
    """A flat shape with thickness, softly bent: slices, leaves, ham."""
    import bmesh
    n = len(outline); V, F = [], []; rows = [(1, 0), (1, h - bevel), (1 - bevel * 6, h)] + [(k, h + dome * (1 - k * k)) for k in (.75, .5, .25)]
    for k, z in rows:
        for i, (x, y) in enumerate(outline): V.append((x * k, y * k, z + wave * k * math.sin(i / n * 2 * math.pi * 3)))
    for a in range(len(rows) - 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
    F += [tuple(range(n))[::-1], tuple((len(rows) - 1) * n + i for i in range(n))]; me = mesh(name, V, F, mat)
    if side: me.materials.append(M[side]); [setattr(p, "material_index", 1) for p in list(me.polygons)[:n]]
    me.shade_auto_smooth(angle=.8) if hasattr(me, "shade_auto_smooth") else None; return me
circ = lambda r, n=40, j=0.0, q=None: [(r * (1 + (q.gauss(0, j) if q else 0)) * math.cos(2 * math.pi * i / n), r * (1 + (q.gauss(0, j) if q else 0)) * math.sin(2 * math.pi * i / n)) for i in range(n)]
def blob(r, q, k=3, a=.09, n=64):
    ph = [(q.uniform(0, 6.3), q.uniform(.4, 1) * a / (j + 1)) for j in range(k)]; return [(r * (1 + sum(b * math.cos((j + 2) * t + p) for j, (p, b) in enumerate(ph))) * math.cos(t), r * (1 + sum(b * math.cos((j + 2) * t + p) for j, (p, b) in enumerate(ph))) * math.sin(t)) for t in (2 * math.pi * i / n for i in range(n))]
def rough(me, amp, q, size=60.0):
    from mathutils import noise
    o = q.uniform(0, 90)
    for v in me.vertices: v.co += v.co.normalized() * amp * noise.fractal(v.co * size + Vector((o, o, o)), 1.0, 2.0, 3)
    return me
def leaf_(L, W, mat, q, curl=.25, ruffle=0.0, nu=15, nv=9):
    V, F = [], []
    for i in range(nu):
        t = i / (nu - 1); w = W * math.sin(math.pi * min(1, t * .93 + .035)) ** .75
        for j in range(nv): s = j / (nv - 1) * 2 - 1; V.append((s * w, L * (t - .5), .004 + curl * W * s * s * .8 + .1 * L * math.sin(t * 2.6) * curl + ruffle * abs(s) ** 2 * math.sin(t * 23 + s * 3 + q.random() * .7)))
    for i in range(nu - 1): F += [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for j in range(nv - 1)]
    return mesh("leaf_", V, F, mat)

# every ingredient returns a list of (mesh, place, turn, size)
def sourdough(q, mat="loaf"):
    o = [(x * 1.18, y * (.86 if y < 0 else 1.0) - .10 * abs(x)) for x, y in blob(.052, q, 3, .05)]; return [(rough(edged(slab("slice", o, .013, mat, "crust", .003), o), .0012, q, 120), (0, 0, 0), (0, 0, q.uniform(-.3, .3)), 1)]
def toastie(q):
    s = .046; o = [(max(-s, min(s, x * 1.5)), max(-s, min(s, y * 1.5))) for x, y in circ(s, 48)]; return [(rough(slab("toast", o, .012, "toast", "crust", .003), .0008, q, 120), (0, 0, k * .0135), (0, 0, k * .22), 1) for k in range(2)]
def egg(q): return [(rough(slab("white", blob(.030, q, 4, .13), .006, "eggwhite", None, .002, .0006, .006), .0009, q, 50), (0, 0, 0), (0, 0, 0), 1), (lathe("yolk", [(.0145, 0), (.0142, .004), (.0115, .0085), (.006, .011), (0, .0118)], "yolk", 32), (.002, .001, .008), (0, 0, 0), 1)]
def boiled(q): return [(lathe("half", [(0, .012), (.0195, .012), (.0212, .010), (.019, .003), (.012, 0), (0, 0)], "eggwhite", 36), (k * .023, k * .016, 0), (.12, .06, k * 1.3), (1.18, .94, 1)) for k in (-1, 1)] + [(lathe("yolkcut", [(.0112, .0118), (.0105, .0132), (0, .0136)], "yolk", 28), (k * .023, k * .016, 0), (.12, .06, k * 1.3), 1) for k in (-1, 1)]
def baconed(q, n=3):
    P = []
    for k in range(n):
        V, F, L = [], [], .115; a = q.uniform(0, 6)
        for i in range(56):
            t = i / 55; y = L * (t - .5); z = .0045 + .0034 * math.sin(t * 15 + a) + .0012 * math.sin(t * 31 + 2 * a); w = .0118 * (1 + .13 * math.sin(t * 8 + a) + .05 * math.sin(t * 21))
            for s in (-1, -.33, .33, 1): V.append((s * w + .003 * math.sin(t * 6 + a), y, z + .0012 * s * math.sin(t * 19 + a)))
        for i in range(55): F += [(i * 4 + j, i * 4 + j + 1, (i + 1) * 4 + j + 1, (i + 1) * 4 + j) for j in range(3)]
        me = mesh("bacon", V, F, "bacon"); P.append((me, ((k - (n - 1) / 2) * .0265, q.uniform(-.006, .006), 0), (0, 0, q.uniform(-.07, .07)), 1))
    return P
def salmoned(q): return [(slab("salmon", [(x * 1.45, y * .72) for x, y in blob(.022, q, 3, .07)], .004, "salmon", None, .001, .0022, .003), (math.cos(k * 1.25) * .019, math.sin(k * 1.25) * .019, k * .0032), (q.uniform(-.1, .1), q.uniform(-.1, .1), k * 1.25 + 1.2), 1.1) for k in range(5)]
def fillet(q): return [(rough(slab("fillet", [(max(-.047, min(.047, x * 1.5)), max(-.024, min(.024, y * .85))) for x, y in circ(.036, 60)], .021, "seared", "salmon", .004, 0, .003), .0014, q, 60), (0, 0, 0), (0, 0, .1), 1)]
def hams(q): return [(slab("ham", blob(.034, q, 3, .03), .0016, "ham", None, .0005, .0007), ((k - 1) * .017, (k - 1) * -.010, .001 + k * .0042), (.05, -.10, .5 * k), 1) for k in range(3)]
def cheddars(q): return [(box("cheddar", .046, .046, .004, "cheddar", .001), (0, 0, k * .0042), (0, 0, k * .42), 1) for k in range(3)]
def mozz(q): return [(lathe("mozz", [(0, 0), (.017, .0005), (.0185, .003), (.017, .0062), (0, .007)], "mozz", 32), ((k - 1) * .021, (k % 2) * .008, k * .003), (.12, .05 * k, k), 1) for k in range(3)]
def parms(q): return [(slab("shaving", [(x * 1.7, y * .6) for x, y in blob(.012, q, 3, .2, 26)], .0011, "parm", None, .0003, .002, .003), (q.gauss(0, .012), q.gauss(0, .012), .002 + k * .0016), (q.uniform(-.35, .35), q.uniform(-.35, .35), q.uniform(0, 6)), 1) for k in range(8)]
def grilled(q):
    P = []
    for k in range(5):
        o = [(x * .52, y * 1.22) for x, y in blob(.026, q, 2, .05, 40)]; P.append((rough(slab("chicken", o, .013, "chicken", None, .004, 0, .002), .001, q, 60), ((k - 2) * .0185, .002 * (k - 2) ** 2, .002 * k), (0, -.22, .12 * (k - 2)), 1))
    return P
def wedges_(q): return [(mesh("wedge", [(-.034, -.009, 0), (.034, -.009, 0), (.030, 0, .015), (-.030, 0, .015), (-.034, .009, 0), (.034, .009, 0)], [(0, 1, 2, 3), (4, 3, 2, 5), (0, 3, 4), (1, 5, 2), (0, 4, 5, 1)], "potato", False), (q.gauss(0, .012), (k - 2) * .013, .001 + .006 * (k % 2)), (q.uniform(-.2, .2), 0, q.uniform(-.7, .7)), 1) for k in range(5)]
def lettuce(q, n=6): return [(leaf_(.07, .026, "leafy", q, .35, .0045, 26, 13), (.017 * math.cos(k * 6.28 / n), .017 * math.sin(k * 6.28 / n), .001 * k), (0, 0, k * 6.28 / n - 1.57), q.uniform(.85, 1.1)) for k in range(n)]
def basils(q, n=5): return [(leaf_(.034, .0105, "basil", q, .5), (.011 * math.cos(k * 6.28 / n), .011 * math.sin(k * 6.28 / n), .002 + .001 * k), (.1, 0, k * 6.28 / n - 1.57), q.uniform(.75, 1.1)) for k in range(n)]
def micro(q, n=16): return [(leaf_(.012, .0042, "herb", q, .4, 0, 7, 5), (q.gauss(0, .011), q.gauss(0, .011), .003 + .004 * q.random()), (q.uniform(-.5, .5), q.uniform(-.5, .5), q.uniform(0, 6)), q.uniform(.8, 1.5)) for k in range(n)]
def shrimps(q, n=3):
    P = []; pts = [(.0165 * math.cos(a), .0165 * math.sin(a), .0072) for a in np.linspace(-.6, 3.9, 30)]; rad = [.0072 * (1 - .55 * (i / 29) ** 1.6) * (1 + .09 * abs(math.sin(i * .95))) * (.55 if i == 0 else 1) for i in range(30)]; body = mesh("shrimp", *tube(pts, rad, 14), "shrimp")
    e = pts[-1]; tail = [(leaf_(.012, .0035, "shrimp", q, .3, 0, 7, 5), (e[0] - .001 + d * .004, e[1] - .008, .004), (0, 0, d * .5), 1) for d in (-1, 1)]
    for k in range(n):
        a = k * 6.28 / n; a += .5; x, y, rz = (.0225 * math.cos(a), .0225 * math.sin(a), a + 1.2) if n > 1 else (0, 0, 0); c, s = math.cos(rz), math.sin(rz); P.append((body, (x, y, .001 * k), (0, 0, rz), 1)); P += [(m, (x + c * l[0] - s * l[1], y + s * l[0] + c * l[1], l[2] + .001 * k), (0, 0, rz + t[2]), 1) for m, l, t, _ in tail]
    return P
def garlics(q): return [(lathe("clove", [(0, 0), (.0062, .001), (.0082, .006), (.0060, .013), (.0018, .019), (0, .0205)], "garlic", 18), (q.gauss(0, .012), (k - 1) * .013, .006), (1.45, q.uniform(-.3, .3), q.uniform(0, 6)), 1.15) for k in range(3)]
def hoop(R_, r, mat, sq=1.0): return mesh("hoop", *tube([(R_ * math.cos(a), R_ * math.sin(a), r) for a in np.linspace(0, 2 * math.pi, 41)], r, 10), mat)
def onions(q, mat="onion"): return [(hoop(r_, .0022, "pickled"), (.011 * math.cos(k * 2), .011 * math.sin(k * 2), .001 + k * .0025), (q.uniform(-.2, .2), q.uniform(-.2, .2), 0), 1) for k, r_ in enumerate((.019, .015, .012, .017, .009))]
def jalas(q):
    P = []
    for k in range(5): x, y = q.gauss(0, .014), (k - 2) * .0125; P += [(hoop(.0082, .0024, "jala"), (x, y, .001 * k), (.15, 0, 0), 1), (lathe("jin", [(0, .001), (.0072, .001), (.0072, .003), (0, .003)], "jalain", 20), (x, y, .001 * k), (.15, 0, 0), 1)] + [(ball("sd", .0012, "seed", 6), (x + .0042 * math.cos(j * 1.26), y + .0042 * math.sin(j * 1.26), .003 + .001 * k), (0, 0, 0), 1) for j in range(5)]
    return P
def nest(q, mat="noodle", w=.00105, R_=.050, n=95, flat=1.0):
    P = []
    for k in range(n):
        r0 = R_ * q.uniform(.12, 1) ** .75; a0 = q.uniform(0, 6.3); sweep = q.uniform(2.2, 5.6); cx, cy = q.gauss(0, .004), q.gauss(0, .004); top = .026 * (1 - (r0 / R_) ** 2) + .003; wob = q.uniform(0, 6.3); lift = q.uniform(.55, 1)
        P.append(tube([(cx + (r0 + .0035 * math.sin(t * 7 + wob)) * math.cos(a0 + sweep * t), cy + (r0 + .0035 * math.sin(t * 7 + wob)) * math.sin(a0 + sweep * t), max(w, top * lift + .003 * math.sin(t * 9 + wob * 2))) for t in np.linspace(0, 1, 30)], w, 7))
    me = mesh("nest", *join(P), mat); return [(me, (0, 0, 0), (0, 0, 0), (1, 1, flat))]
def putos(q): return [(lathe("puto", [(0, 0), (.0135, 0), (.0185, .012), (.0180, .016), (.0125, .0205), (0, .022)], "puto", 32), (k * .019, k * .006, 0), (0, 0, 0), 1) for k in (-1, 1)] + [(box("chz", .013, .004, .0035, "cheddar", .001), (k * .019 + .001, k * .006 + d * .005, .0208), (0, 0, .5 + d * .5), 1) for k in (-1, 1) for d in (-.6, .6)]
def ukoy(q): return [(rough(lathe("ukoy", [(0, 0), (.026, .001), (.031, .005), (.027, .010), (.014, .012), (0, .012)], "fritter", 72), .0042, q, 95), (0, 0, .002), (0, 0, 0), 1)] + [(mesh("bit", *tube([(q.gauss(0, .013), q.gauss(0, .013), .0125), (q.gauss(0, .013), q.gauss(0, .013), .0135)], .0011, 6), ("corn", "fritter", "herb")[k % 3]), (0, 0, 0), (0, 0, 0), 1) for k in range(12)] + [(m, (a[0] * .5, a[1] * .5, a[2] + .011), t, .62) for m, a, t, _ in shrimps(q, 1)]
def almonds(q): return [(slab("almond", [(x * .62 * (1 - .22 * y / .011), y) for x, y in circ(.011, 30)], .0042, "almond", None, .0014, 0, .0016), (q.gauss(0, .012), q.gauss(0, .012), .001 * k), (q.uniform(-.2, .2), q.uniform(-.2, .2), q.uniform(0, 6)), 1) for k in range(6)]
def chilis(q): return [(mesh("chili", *tube([(.016 * t, .006 * math.sin(t * 1.6), .003) for t in np.linspace(-1, 1, 14)], [.0008 + .0030 * math.sin(math.pi * min(1, .12 + i / 13 * .9)) ** .8 for i in range(14)], 10), "chili"), (0, (k - .5) * .013, 0), (0, 0, k * .7 + .2), 1) for k in range(2)] + [(mesh("cstem", *tube([(.0155, .005, .003), (.022, .009, .004)], .0009, 6), "stem"), (0, (k - .5) * .013, 0), (0, 0, k * .7 + .2), 1) for k in range(2)]
def meatballs(q): return [(rough(ball("meat", .0135, "beef", 26), .0013, q, 80), (.0165 * math.cos(k * 2.1), .0165 * math.sin(k * 2.1), 0), (0, 0, k), 1) for k in range(3)]
def pool(mat, r=.030, h=.0035): return lambda q: [(slab("pool", blob(r, q, 4, .10), h, mat, None, h * .45, 0, .002), (0, 0, 0), (0, 0, 0), 1)]
def dollop(mat, r=.017): return lambda q: [(slab("dollop", blob(r, q, 4, .10), .003, mat, None, .0013, 0, r * .42), (0, 0, 0), (0, 0, 0), 1), (slab("dollop2", [(x * .9 + .002, y * .55) for x, y in blob(r * .62, q, 3, .12)], .002, mat, None, .0009, 0, r * .24), (0, 0, r * .36), (.1, .1, q.uniform(0, 6)), 1)]
def poached(q): return [(rough(slab("poached", blob(.027, q, 4, .10), .008, "eggwhite", None, .003, .0005, .011), .0012, q, 55), (0, 0, 0), (0, 0, 0), 1), (lathe("peek", [(.0125, 0), (.0118, .0028), (.007, .0052), (0, .006)], "yolk", 32), (.003, .002, .0155), (0, 0, 0), (1, .86, 1)), (slab("drip", [(x, y * .62) for x, y in blob(.013, q, 4, .2)], .0012, "holland", None, .0005, 0, .0012), (-.010, -.007, .0155), (.3, -.45, q.uniform(0, 6)), 1)]
def shiitake(q, dark=True): return [(lathe("cap", [(0, .017), (.008, .0165), (.0145, .012), (.0175, .006), (.0165, .003), (.013, .004), (0, .005)], "shroomcap" if dark else "shroom", 32), (.02 * math.cos(k * 2.1), .02 * math.sin(k * 2.1), 0), (.2 * math.sin(k), .2 * math.cos(k), k), q.uniform(.85, 1.1)) for k in range(3)]
def shroomslices(q):
    o = [(.0165 * math.cos(a), .004 + .0125 * math.sin(a)) for a in np.linspace(0, math.pi, 17)] + [(-.0165, 0), (-.012, -.004), (-.0048, -.002), (-.0044, -.0155), (0, -.017), (.0044, -.0155), (.0048, -.002), (.012, -.004), (.0165, 0)]
    return [(slab("ms", o, .0034, "shroom", "shroomcap", .0008), (q.gauss(0, .019), q.gauss(0, .017), .001 + k * .0025), (q.uniform(-.2, .2), q.uniform(-.2, .2), q.uniform(0, 6)), 1.1) for k in range(8)]
def tomslices(q): return [(lathe("tom", [(0, .0062), (.0195, .0062), (.0212, .005), (.0212, .0012), (0, 0)], "tomcut", 40), (.021 * math.cos(k * 2.1 + .4), .021 * math.sin(k * 2.1 + .4), k * .0032), (.1, .06, k), 1) for k in range(3)]
def cherry(q): return [(lathe("ch", [(0, .0085), (.0098, .0085), (.0112, .007), (.0095, .002), (.004, 0), (0, 0)], "chcut", 28), (q.gauss(0, .006) + .017 * math.cos(k * 1.05), .017 * math.sin(k * 1.05), 0), (.15, .1, k), 1) for k in range(6)]
def melons(q):
    P = []
    for k in range(4):
        v = [(-.026, 0), (.026, 0), (0, .036)]; V = [(x, y, z) for z in (0, .011) for x, y in v]; P += [(mesh("melon", V, [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], "melon", False), (.012 * math.cos(k * 1.57), .012 * math.sin(k * 1.57), .002 * k), (0, 0, k * 1.57 + .3), 1)]
        a = k * 1.57 + .3; c, s = math.cos(a), math.sin(a)
        for m_, d, w in (("rindin", -.0016, .0034), ("rind", -.0042, .0022)): P.append((box("rd", .052, w, .011, m_, .0006), (.012 * math.cos(k * 1.57) - s * d, .012 * math.sin(k * 1.57) + c * d, .002 * k), (0, 0, a), 1))
        P += [(ball("ms", .0013, "char", 6), (.012 * math.cos(k * 1.57) + c * x - s * y, .012 * math.sin(k * 1.57) + s * x + c * y, .0105 + .002 * k), (0, 0, a), (1, 1.7, .6)) for x, y in ((-.010, .010), (.010, .010), (0, .019), (0, .006))]
    return P
def fetas(q): return [(rough(box("feta", .013, .013, .012, "feta", .0015), .0009, q, 130), (q.gauss(0, .015), q.gauss(0, .015), .003 * (k % 3)), (q.uniform(-.2, .2), q.uniform(-.2, .2), q.uniform(0, 6)), q.uniform(.8, 1.1)) for k in range(8)]
def nuts_(q): return [(rough(ball("nut", .0072, "walnut_", 18), .0026, q, 150), (q.gauss(0, .015), q.gauss(0, .015), 0), (0, 0, q.uniform(0, 6)), (1.2, .85, .8)) for k in range(7)]
def slices(mat, r=.026, n=3): return lambda q: [(lathe("sl", [(0, .0042), (r - .0006, .0042), (r, .0034), (r, .0008), (0, 0)], mat, 48), (.018 * (k - (n - 1) / 2), .008 * math.sin(k * 2), .0036 * k), (.08, -.12, k * .7), 1) for k in range(n)]
def mangos(q): return [(slab("mango", [(x * .42, y * 1.25 + 6 * x * x) for x, y in circ(.024, 40)], .006, "mango", None, .002, 0, .003), ((k - 2) * .0125, 0, .0018 * k), (0, -.2, .1 * (k - 2)), 1) for k in range(5)]
def avos(q): return [(slab("avo", [(x * .42, y * 1.2 + 6 * x * x) for x, y in circ(.024, 40)], .006, "avo", None, .002, 0, .003), ((k - 1.5) * .0125, 0, .0018 * k), (0, -.2, .1 * (k - 1.5)), 1) for k in range(4)]
def cukes(q): return [(lathe("cu", [(0, .0036), (.0168, .0036), (.0175, .0028), (.0175, .0006), (0, 0)], "cuke", 40), (.0135 * (k - 2.5), .007 * math.sin(k * 1.9), .003 * k), (.06, -.14, k), 1) for k in range(6)]
def peppers(q): return [(mesh("pp", *tube([((.0165 + .0030 * math.cos(3 * a)) * math.cos(a), (.0165 + .0030 * math.cos(3 * a)) * math.sin(a), .003) for a in np.linspace(0, 2 * math.pi, 49)], .0026, 10), "pepper"), (.012 * (k - 1), .009 * math.sin(k * 2), .004 * k), (.1, .1, k), 1) for k in range(3)]
def corns(q): return [(ball("pc", .0036, ("pea", "corn")[k % 2], 10), (q.gauss(0, .013), q.gauss(0, .013), .002 * (k % 3)), (0, 0, 0), 1) for k in range(26)]
def oils(q): return [(lathe("oil", [(0, .0015), (r_ * .8, .0013), (r_, 0)], "oil", 28), (q.gauss(0, .012), q.gauss(0, .012), 0), (0, 0, 0), 1) for r_ in (.0085, .006, .0042, .003, .005)]

# dish: what is on the plate, how far out, at which angle, how big
DISH = {
  "mushroom-open-toast": [(sourdough, .030, 150, 1.0), (shroomslices, .044, 330, 1.05), (dollop("creamch"), .066, 60, 1.0), (micro, .058, 245, 1.2), (dollop("mayo", .012), .072, 105, 1.0)],
  "classic-bruschetta-open-toast": [(sourdough, .030, 40, 1.0), (cherry, .050, 200, 1.3), (dollop("creamch"), .068, 125, 1.0), (basils, .062, 300, 1.15), (oils, .070, 255, 1.0)],
  "bacon-eggs-benedict": [(poached, .036, 95, 1.05), (poached, .046, 200, 1.0), (baconed, .046, 325, .92), (dollop("holland", .015), .070, 155, 1.0), (dollop("creamch", .013), .073, 262, 1.0)],
  "salmon-eggs-benedict": [(salmoned, .042, 25, 1.15), (poached, .044, 170, 1.05), (sourdough, .050, 280, .72), (dollop("holland", .015), .070, 115, 1.0), (micro, .072, 335, 1.0)],
  "classic-club-sandwich": [(hams, .040, 140, 1.1), (baconed, .050, 15, .78), (cheddars, .050, 260, .95), (lettuce, .062, 320, .72), (dollop("mayo", .013), .074, 200, 1.0)],
  "the-garden-blt": [(baconed, .034, 90, .95), (tomslices, .048, 330, 1.05), (lettuce, .050, 215, .95), (dollop("mayo", .014), .074, 275, 1.0)],
  "chicken-sunrise-sandwich": [(grilled, .036, 120, 1.0), (egg, .046, 350, 1.15), (tomslices, .056, 240, .85), (dollop("mayo", .013), .075, 60, 1.0)],
  "golden-cheese-ham-toastie": [(toastie, .036, 140, 1.0), (cheddars, .050, 25, .9), (mozz, .062, 90, .85), (hams, .056, 215, .85), (wedges_, .054, 310, 1.0)],
  "shrimp-royale-burger": [(shrimps, .034, 100, 1.25), (garlics, .066, 190, 1.0), (onions, .056, 335, 1.15), (jalas, .058, 255, 1.0), (dollop("mayo", .013), .074, 30, 1.0)],
  "chicken-alfredo-pasta-with-puto-cheese": [(nest, .018, 100, .95), (grilled, .056, 320, .74), (parms, .066, 235, 1.0), (putos, .072, 30, .9)],
  "herb-infused-pesto-pasta-with-ukoy": [(lambda q: nest(q, "pestoed"), .018, 100, .95), (pool("pesto", .015, .005), .070, 175, 1.0), (almonds, .068, 240, 1.0), (parms, .070, 15, .8), (ukoy, .066, 310, .85)],
  "shrimp-aglio-e-olio-pasta-with-ukoy": [(nest, .018, 110, .92), (shrimps, .054, 330, .98), (garlics, .072, 215, .9), (chilis, .076, 170, .9), (ukoy, .068, 265, .8), (micro, .072, 40, .9)],
  "tomato-meatball-bolognese-pasta-with-puto-cheese": [(lambda q: nest(q, "noodle", .0017, .048, 60), .020, 110, .95), (pool("sauce", .024, .004), .056, 330, 1.0), (meatballs, .054, 335, 1.0), (putos, .073, 245, .85), (basils, .072, 30, .8)],
  "truffle-mushroom-cream-pasta-with-ukoy": [(lambda q: nest(q, "creamy", .0017, .048, 60), .018, 100, .95), (shiitake, .060, 335, 1.0), (lambda q: baconed(q, 2), .068, 215, .52), (ukoy, .068, 280, .8), (pool("truffled", .014, .004), .073, 30, 1.0)],
  "feta-melon-garden": [(melons, .030, 110, 1.15), (fetas, .054, 330, 1.05), (nuts_, .062, 235, 1.0), (slices("lemon", .017, 2), .070, 30, .95), (micro, .074, 280, .9)],
  "seasonal-garden-egg-salad": [(lettuce, .034, 110, 1.02), (boiled, .046, 340, 1.05), (mangos, .056, 240, .95), (avos, .064, 40, .8), (cherry, .070, 290, .72)],
  "chicken-harvest-bowl": [(grilled, .032, 90, 1.05), (lettuce, .050, 330, .95), (corns, .062, 235, 1.0), (cukes, .062, 285, .72), (cherry, .070, 175, .75)],
  "atlantic-salmon-garden": [(fillet, .030, 100, 1.05), (lettuce, .048, 225, .95), (onions, .058, 320, 1.0), (cukes, .062, 275, .78), (peppers, .066, 15, .8)],
}
PLATE = lathe("plate_", [(0, .008), (.088, .008), (.097, .0095), (.107, .0155), (.134, .0212), (.1375, .0212)], "stone_ware", 128); RIM = lathe("rim_", [(.1375, .0212), (.1395, .0198), (.1388, .0175), (.104, .006), (.082, .001), (0, .001)], "clay_edge", 128)
DIP = [(0, .008), (.088, .008), (.097, .0095), (.107, .0155), (.134, .0212), (.2, .0212)]
def plated(id_):
    """A plate with that dish's ingredients set out on it."""
    q = random.Random(id_); P = [(PLATE,), (RIM,)]; BIG = 1.36
    for z_, (f, d, a, s) in enumerate(DISH[id_]):
        a = math.radians(a); s *= BIG; d *= 1.24; ox, oy, rz = d * math.cos(a), d * math.sin(a), q.uniform(-.25, .25); c, n = math.cos(rz), math.sin(rz)
        part = []; lift = 0
        for me, l, t, k in f(q): sc = tuple(v * s for v in k) if hasattr(k, "__len__") else k * s; at = np.array([(ox + s * (c * l[0] - n * l[1]), oy + s * (n * l[0] + c * l[1]), .0085 + .0012 * z_ + s * l[2])]); tm = Matrix.LocRotScale(None, __import__("mathutils").Euler((t[0], t[1], t[2] + rz)), Vector(sc if isinstance(sc, tuple) else (sc,) * 3)); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); w = co.reshape(-1, 3) @ np.array(tm.to_3x3()).T + at; far = np.hypot(w[:, 0], w[:, 1]) > .088; up = float(np.max(np.interp(np.hypot(w[far, 0], w[far, 1]), *zip(*DIP)) + .0004 - w[far, 2])) if far.any() else 0; lift = max(lift, min(.014, up)); part.append((me, (ox + s * (c * l[0] - n * l[1]), oy + s * (n * l[0] + c * l[1]), .0085 + .0012 * z_ + s * l[2]), (t[0], t[1], t[2] + rz), sc))
        P += [(me, (x, y, z + lift), t, sc) for me, (x, y, z), t, sc in part]
    return group(id_, P)

# ---------------------------------------------------------------- drinks
M["ice"] = (lambda m: (m.t.links.new(m.add("MixShader", None, i0=.52, i1=m.add("BsdfTransparent", Color=(1, 1, 1, 1)).outputs[0], i2=m.add("BsdfPrincipled", None, Base_Color=(.95, .97, .97, 1), Roughness=.06, Coat_Weight=1.0, Subsurface_Weight=.3).outputs[0]).outputs[0], m.out.inputs[0]), m.m)[1])(Mat("ice2"))
def layered(name, cols, fizzy):
    """Three colours, top to bottom, bleeding into each other."""
    a, b, c = (rich(lin(h)) for h in cols); m = Mat(name); co = m.add("TexCoord").outputs["Object"]; z = m.add("SeparateXYZ", Vector=co).outputs[2]; sd = sum(map(ord, name)) % 97
    n = m.add("TexNoise", Vector=m.add("Mapping", Vector=co, Location=(sd, 0, 0), Scale=(34, 34, 13)).outputs[0], Scale=1.0, Detail=5.0, Distortion=1.4).outputs[0]; h = m.math("ADD", m.math("MULTIPLY", z, 10.6), m.math("MULTIPLY", m.math("SUBTRACT", n, .5), .44)); mid = lambda p, q_, t=.5: tuple(x * (1 - t) + y * t for x, y in zip(p, q_))
    col = m.ramp(h, [(.10, mid(c, (0, 0, 0), .12)), (.30, c), (.42, mid(c, b)), (.52, b), (.62, mid(a, b)), (.74, a)])
    m.bsdf(Base_Color=col, Roughness=.12 if fizzy else .22, Subsurface_Weight=.15 if fizzy else .22, Subsurface_Radius=(.012, .01, .006), Transmission_Weight=.45 if fizzy else 0.0, IOR=1.33); return m.m
CITRUS = {"citron": "citron", "lemon": "lemon", "grapefruit": "grapef", "mandarin": "mandar"}
GOBLET = [(0, 0), (.040, 0), (.0425, .003), (.0425, .008), (.0350, .102), (.0338, .103), (.0330, .102), (.0402, .012), (.038, .009), (0, .009)]; wall = lambda z: .0398 - .0072 * (z - .012) / .09
OUTER = [(.0255 + .0205 * math.sin(t * 1.45) ** .8, .003 + .0615 * t) for t in np.linspace(0, 1, 22)]; CUPPED = [(0, .0), (.0235, .0), (.0255, .0012)] + OUTER + [(OUTER[-1][0] - .0012, .0657), (OUTER[-1][0] - .0026, .0645)] + [(a - .0032, b + .001) for a, b in OUTER[::-1][1:-1]] + [(0, .008)]
def written(r, z, size, slope, mat):
    me = lettering("NÚU", r, z, size, slope); me.materials.clear(); me.materials.append(M[mat]); return me
def drink(d):
    q = random.Random(d["id"]); hot, cat, name = d["hot"], d["category"], d["name"].lower()
    if hot:
        top = "crema" if cat in ("coffee", "latte") and "espresso" not in name else d["id"]
        if top == d["id"]: c = rich(lin(d["layers"][0] if cat == "tea" else "#3a1c0e")); M[top] = plain(top, c, .06, Coat_Weight=1.0, Transmission_Weight=.35 if cat == "tea" else 0, IOR=1.33)
        HV, HF, hn, hk = [], [], 28, 14
        for i in range(hn):
            t = math.pi * i / (hn - 1); x, z = .0425 - .004 * i / hn + .0235 * math.sin(t) ** .85, .0375 + .0175 * math.cos(t); u, v = math.sin(t), math.cos(t); w_ = .0043 + .0012 * abs(math.cos(t))
            HV += [(x + u * w_ * math.cos(b) * .8, w_ * 1.15 * math.sin(b), z + v * w_ * math.cos(b) * .8) for b in np.linspace(0, 2 * math.pi, hk, endpoint=False)]
        for i in range(hn - 1): HF += [(i * hk + j, i * hk + (j + 1) % hk, (i + 1) * hk + (j + 1) % hk, (i + 1) * hk + j) for j in range(hk)]
        hd = mesh("handle", HV, HF, "ceramic")
        P = [(lathe("cupped", CUPPED, "ceramic", 72),), (hd, (0, 0, 0), (0, 0, .28)), (lathe("tea", [(0, .0565), (.0418, .0565)], top, 48),), (written(.0418, .026, .0165, -.17, "tea_ink"),)]
        if cat == "tea":
            for k, mt in CITRUS.items():
                if k in name: P.append((slices(mt, .017, 1)(q)[0][0], (.012, -.008, .0545), (.05, .04, .4)))
        return group(d["id"], P)
    fizzy = cat == "ade"; M[d["id"]] = layered(d["id"], d["layers"], fizzy); full = .090 if cat in ("frappe", "shake", "smoothie") else .084
    P = [(lathe("tumbler", GOBLET, "glass", 96),), (lathe("drink", [(0, .0095), (.0375, .0097), (.0396, .0125), (wall(full), full), (wall(full) - .002, full + .0008), (0, full + .0008)], d["id"], 96),), (written(.0394, .047, .018, .08, "tea_ink" if sum(lin(d["layers"][1])) > 1.3 else "ink"),)]
    if cat == "frappe":
        P.append((mesh("whip", *tube([(.0225 * (1 - t) ** .8 * math.cos(t * 19), .0225 * (1 - t) ** .8 * math.sin(t * 19), .0945 + .031 * t) for t in np.linspace(0, .985, 150)], [.0098 - .0062 * t for t in np.linspace(0, 1, 150)], 16), "whip"),)); cr = "choc" if "cookies" not in name else "char"; cr = "pesto" if "matcha" in name else cr
        for k in range(46): a, r = q.uniform(0, 6.3), .027 * q.random() ** .6; P.append((ball(f"cr{k % 5}", .0010 + .0005 * (k % 5) / 2, cr, 7), (r * math.cos(a), r * math.sin(a), .1015 + .029 * (1 - (r / .030) ** 1.1)), (0, 0, a)))
    elif cat in ("shake", "smoothie"):
        P.append((slab("foam", blob(.0318, q, 5, .03), .003, "whip", None, .0014, .0006, .006), (0, 0, .0895))); P.append((ball("cherry", .0065, "berry", 20), (.004, -.004, .099))) if "strawberry" in name or "berry" in name else None
        if "mango" in name: P += [(box("mg", .008, .008, .008, "mango", .0015), (.010 * math.cos(k * 2.1), .010 * math.sin(k * 2.1), .0965), (.3, .2, k)) for k in range(3)]
        if "kiwi" in name: P.append((slices("cuke", .013, 1)(q)[0][0], (0, -.004, .101), (.5, .1, 0)))
    else:
        for k in range(7): a = k * .92 + q.random(); r = .018 if k else 0; P.append((box("cube", .0155, .0155, .0145, "ice", .003), (r * math.cos(a), r * math.sin(a), full - .0065 + .0045 * (k % 2)), (q.uniform(-.5, .5), q.uniform(-.5, .5), a)))
        if fizzy:
            for k, mt in CITRUS.items():
                if k in name: P.append((lathe("rimslice", [(0, .0036), (.0215, .0036), (.022, .003), (.022, .0006), (0, 0)], mt, 48), (.024, -.012, .100), (1.35, .25, .5), 1))
            P.append((leaf_(.026, .0085, "basil", q, .5), (-.008, -.014, .092), (.5, .2, .8))); P.append((leaf_(.022, .0075, "basil", q, .5), (-.015, -.006, .093), (.4, -.3, 2.0)))
            if not any(k in name for k in CITRUS): P += [(ball("fb", .0052, "berry" if "hibiscus" in name else "pea" if "grape" in name else "rose" if "guava" in name else "mango", 16), (.012 * math.cos(k * 2 + .4), .012 * math.sin(k * 2 + .4) - .004, full + .004)) for k in range(3)]
    return group(d["id"], P)
