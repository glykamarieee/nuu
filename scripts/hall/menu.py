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
for k in WHAT: globals()[k](); print("DONE", k, flush=True)
