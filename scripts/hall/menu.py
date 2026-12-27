"""One picture of every dish and drink for the Menu page.

blender -b --factory-startup -P menu.py -- OUT_DIR drinks.json food|drinks|ledge ... [only=id,id]
"""
import bpy, math, os, random, sys, json
import numpy as np
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index("--") + 1:]; OUT, LIST, WHAT = os.path.abspath(argv[0]), json.load(open(argv[1], encoding="utf8")), [a for a in argv[2:] if "=" not in a]; ONLY = next((a[5:].split(",") for a in argv[2:] if a.startswith("only=")), None)
D = bpy.data; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; root = S.collection; R = random.Random(7); H, X = 8.0, 5.1
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); TEX = os.path.join(ROOT, "renders", "tex")
src = open(os.path.join(HERE, "hall.py"), encoding="utf8").read(); cut = lambda a, b: src[src.index(a):src.index(b)]
exec(cut("# ---------------------------------------------------------------- materials", "prof = lambda z") + cut("def group(name", "SWEET = [") + cut("def lettering(", "def matcha():"), globals()); exec(open(os.path.join(HERE, "food.py"), encoding="utf8").read(), globals())
S.render.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.get_devices()
for d in p.devices: d.use = d.type == "OPTIX"
cy = S.cycles; cy.device = "GPU"; cy.samples = int(os.environ.get("SPP", "96")); cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_use_gpu = True; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False
S.render.film_transparent = True; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.render.use_persistent_data = True
cam = D.cameras.new("c"); C = D.objects.new("c", cam); root.objects.link(C); S.camera = C
w = D.worlds.new("w"); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]
def look(at, to): C.location = at; C.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
def area(loc, size, power, color, aim=(0, 0, 0)):
    l = D.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color; o = D.objects.new("a", l); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); root.objects.link(o)
def each(kind, ids, build):
    os.makedirs(os.path.join(OUT, kind), exist_ok=True)
    for i in ids:
        path = os.path.join(OUT, kind, i + ".png")
        if os.path.exists(path) or (ONLY and i not in ONLY): continue
        c = build(i); o = D.objects.new("show", None); o.instance_type = "COLLECTION"; o.instance_collection = c; root.objects.link(o); S.render.filepath = path; bpy.ops.render.render(write_still=True); D.objects.remove(o); print("MADE", i, flush=True)
def food():
    S.render.resolution_x = S.render.resolution_y = 720; cam.type = "ORTHO"; cam.ortho_scale = .296; look((0, -.0001, 1), (0, 0, 0)); bg.inputs[0].default_value = (1, .93, .84, 1); bg.inputs[1].default_value = .30
    area((-.55, .5, .55), (.35, .35), 13, (1, .90, .76)); area((.7, -.4, .8), (.6, .6), 2.6, (1, .84, .68)); S.view_settings.exposure = float(os.environ.get("EXPO", "0"))
    each("food", list(DISH), plated)
def drinks():
    S.render.resolution_x, S.render.resolution_y = 480, 620; cam.type = "PERSP"; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 24; cam.lens = 100; look((0, -.78, .25), (0, 0, .066)); bg.inputs[0].default_value = (1, .93, .84, 1); bg.inputs[1].default_value = .5
    area((-.45, -.25, .42), (.22, .5), 7, (1, .92, .80), (0, 0, .06)); area((.42, .30, .30), (.14, .5), 8, (1, .78, .52), (0, 0, .06)); area((-.35, .40, .2), (.12, .4), 5, (1, .85, .66), (0, 0, .06)); S.view_settings.exposure = float(os.environ.get("EXPO", "0"))
    by = {d["id"]: d for d in LIST}; each("drinks", list(by), lambda i: drink(by[i]))
def desk():
    """The table under the letter on the Visit page, seen from above: a wide one, and a tall one for phones."""
    exec(cut("def frond(", "def palm("), globals()); by = {d["id"]: d for d in LIST}; q = random.Random(4); bg.inputs[0].default_value = (1, .90, .78, 1); bg.inputs[1].default_value = .34
    M["lacquer"] = plain("lacquer", (.012, .008, .006), .18, Coat_Weight=1.0, Coat_Roughness=.05); M["brass"] = plain("brass", (.62, .40, .16), .25, Metallic=1.0)
    pen = lathe("pen", [(0, 0), (.0012, .004), (.0034, .016), (.0046, .030), (.0046, .085), (.0050, .086), (.0050, .090), (.0046, .091), (.0044, .138), (.002, .142), (0, .142)], "lacquer", 32); band = lathe("band", [(.0051, .083), (.0056, .084), (.0056, .092), (.0051, .093)], "brass", 32); nib = lathe("nib", [(0, 0), (.0013, .004), (.0036, .017), (0, .017)], "brass", 24); under = put(box("under", 4, 4, .02, "lacquer", 0), (0, 0, -.05)); sun = D.lights.new("sun", "SUN"); sun.energy = 3.4; sun.angle = .010; sun.color = (1, .80, .56); so = D.objects.new("sun", sun); so.rotation_euler = (Vector((0, 0, 0)) - Vector((-.75, .55, 1))).to_track_quat("-Z", "Y").to_euler(); root.objects.link(so)
    area((.6, -.6, 1.2), (.9, .9), 5, (1, .86, .70)); fr = mesh("frond", *frond(), "leaf"); cam.type = "ORTHO"; S.render.film_transparent = False; S.render.image_settings.color_mode = "RGB"; S.view_settings.exposure = float(os.environ.get("EXPO", "0"))
    for k in range(-9, 10): put(box("plank", 3, .1385, .03, "top", .003), (q.uniform(-.3, .3), k * .14, -.03))
    def put_(name, x, y, rz=0, s=1): o = D.objects.new(name.name, None); o.instance_type = "COLLECTION"; o.instance_collection = name; o.location = (x, y, 0); o.rotation_euler = (0, 0, rz); o.scale = (s,) * 3; root.objects.link(o); return o
    dish_, dish2 = plated("classic-bruschetta-open-toast"), plated("feta-melon-garden"); quill = group("quill", [(pen,), (band,), (nib,)]); capp, matcha_, ube = (drink(by[i]) for i in ("cappuccino", "matcha-strawberry-latte", "ube-latte"))
    def lay(items, crumbs):
        made_ = []
        for it, x, y, rz, s in items: o = put_(it, x, y, rz, s); made_.append(o); (setattr(o, "rotation_euler", (0, 1.5708, rz)), setattr(o.location, "z", .0058)) if it is quill else None
        for x, y in crumbs: made_ += [put(lathe("crumb", [(0, 0), (.0016, .0006), (0, .0018)], "pastry", 7), (x + q.gauss(0, .035), y + q.gauss(0, .025), .0005), (0, 0, q.uniform(0, 6)), q.uniform(.5, 1.5)) for _ in range(26)]
        return made_
    def shade(spots): 
        made_ = [put(fr, (x, y, z), (0, tilt, rz), s) for x, y, z, tilt, rz, s in spots]; [setattr(o, "visible_camera", False) for o in made_]; return made_
    for name, w, h, wide, items, crumbs, leaves in (("desk-wide", 2560, 1500, 1.25, [(dish_, -.47, -.17, .3, .92), (capp, -.42, .215, -.6, 1.15), (matcha_, .515, -.215, 0, 1.15), (quill, .46, .25, -.55, 1.15)], [(-.33, -.24)], [(-.95, .50, .30, .75, .15, .62), (-.95, .62, .34, .8, -.35, .66), (-.75, .75, .38, .85, -.85, .6), (.05, .80, .36, .85, -1.5, .5)]), ("desk-tall", 1000, 2200, .44, [(capp, -.115, .375, -.6, 1.1), (dish_, .135, .345, .3, .62)], [(.03, .27)], [(-.62, .20, .30, .75, -.1, .5), (-.55, -.12, .32, .8, -.5, .5)])):
        path = os.path.join(OUT, name + ".png")
        if os.path.exists(path): continue
        S.render.resolution_x, S.render.resolution_y = (round(w * float(os.environ.get("SIZE", "1"))), round(h * float(os.environ.get("SIZE", "1")))); cam.sensor_fit = "HORIZONTAL"; cam.ortho_scale = wide; look((0, -.0001, 1), (0, 0, 0)); all_ = lay(items, crumbs) + shade(leaves); S.render.filepath = path; bpy.ops.render.render(write_still=True); print("MADE", name, flush=True)
        for o in all_: D.objects.remove(o)
for k in WHAT: globals()[k](); print("DONE", k, flush=True)
