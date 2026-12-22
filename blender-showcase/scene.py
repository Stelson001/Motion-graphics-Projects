"""Builds the domino film: geometry, materials, rigid-body simulation (baked to keyframes), light cue and camera.
Run inside Blender (any way you like); writes domino.blend and cues.json next to OUT."""
import bpy, json, math, os, random
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("DOMINO_OUT", HERE)
FPS, FRAMES = 24, 240
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, FRAMES
col = sc.collection

# ---------------------------------------------------------------- materials
def srgb(h): return tuple(((c / 255) / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in bytes.fromhex(h)) + (1,)
def mat(name, color, rough=.35, metal=0, trans=0, coat=0, ior=1.45, sss=0, emit=None):
    m = bpy.data.materials.new(name); b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); i = b.inputs
    i["Base Color"].default_value = srgb(color); i["Roughness"].default_value = rough; i["Metallic"].default_value = metal
    i["Transmission Weight"].default_value = trans; i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = .05; i["IOR"].default_value = ior
    if emit: i["Emission Color"].default_value = srgb(emit); i["Emission Strength"].default_value = 0
    return m, b
def wood(name, light, dark):
    m, b = mat(name, light, .42, coat=.25); t = m.node_tree; N, L = t.nodes, t.links
    co = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (5, 5, .55)
    info = N.new("ShaderNodeObjectInfo"); wv = N.new("ShaderNodeTexWave"); wv.wave_type = "RINGS"
    wv.inputs["Scale"].default_value = 1.7; wv.inputs["Distortion"].default_value = 5; wv.inputs["Detail"].default_value = 4
    ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = srgb(dark); ramp.color_ramp.elements[1].color = srgb(light); ramp.color_ramp.elements[0].position = .15
    L.new(co.outputs["Object"], mp.inputs["Vector"]); L.new(info.outputs["Random"], mp.inputs["Location"]); L.new(mp.outputs["Vector"], wv.inputs["Vector"])
    L.new(wv.outputs["Color"], ramp.inputs["Fac"]); L.new(ramp.outputs["Color"], b.inputs["Base Color"]); return m
PLASTIC = [mat("P" + c, c, .22, coat=.6)[0] for c in ("f2502f", "f7c13e", "f4ead8", "f08aa5")]
WOOD = [wood("Oak", "d9a066", "9a5f30"), wood("Walnut", "8a5434", "432414"), wood("Maple", "ecc896", "c38f56")]
GLASS = [mat("G" + c, c, .02, trans=1, ior=1.47)[0] for c in ("fff6ee", "ffb0a0", "e8f6ff", "ffd08a")]
GOLD = [mat("Gold", "f5b64a", .13, 1)[0], mat("Copper", "e88a62", .16, 1)[0], mat("Steel", "e4e6e8", .1, 1)[0]]
SET, _ = mat("Set", "9d8fd6", .62); CREAM, _ = mat("Cream", "f6ecdc", .45); INKM, _ = mat("Ink", "152a30", .35, coat=.3)

# ---------------------------------------------------------------- set
def link(o, m=None):
    col.objects.link(o) if o.name not in col.objects else None
    if m: o.data.materials.append(m)
    return o
def box(name, size, loc, m, bevel=.03, seg=3):
    x, y, z = (s / 2 for s in size); me = bpy.data.meshes.new(name)
    me.from_pydata([(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = link(bpy.data.objects.new(name, me), m); o.location = loc
    if bevel: b = o.modifiers.new("Bevel", "BEVEL"); b.width = bevel; b.segments = seg; b.harden_normals = False
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(60)) if not bevel else None
    return o
# seamless cyclorama: floor sweeping up into the wall
prof = [(-40, 0), (7, 0)] + [(7 + 5 * math.sin(a), 5 - 5 * math.cos(a)) for a in [i * math.pi / 2 / 24 for i in range(1, 25)]] + [(12, 30)]
me = bpy.data.meshes.new("Cyc"); X = (-60, 90)
me.from_pydata([(x, y, z) for y, z in prof for x in X], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)])
for p in me.polygons: p.use_smooth = True
link(bpy.data.objects.new("Cyc", me), SET)

FONT = bpy.data.fonts.load(os.path.join(HERE, "bricolage-700.ttf")); FONT.pack()
def text(name, body, size, loc, m, extrude=.12, bevel=.02, fill=True, align="CENTER"):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = body; cu.font = FONT; cu.size = size; cu.align_x = align; cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = 4
    cu.fill_mode = "BOTH" if fill else "NONE"; cu.space_character = .97; o = link(bpy.data.objects.new(name, cu), m); o.location = loc; o.rotation_euler = (math.pi / 2, 0, 0); return o

# ---------------------------------------------------------------- dominoes on an S curve
DW, DT, DH, GAP, COUNT = .56, .16, 1.12, .46, 56
path = lambda x: Vector((x, 1.25 * math.sin(x * .34) * min(1, x / 5) * (1 - min(1, max(0, (x - 19) / 5)) ** 2), 0))
pts, x = [], 0
for i in range(COUNT):
    pts.append(path(x)); d = (path(x + .01) - path(x)).normalized(); x += GAP * d.x
END_X = pts[-1].x
def material_for(i):
    u = i / COUNT; j = random.random() * .05
    fam = PLASTIC if u + j < .27 else WOOD if u + j < .52 else GLASS if u + j < .77 else GOLD
    return fam, ("plastic" if fam is PLASTIC else "wood" if fam is WOOD else "glass" if fam is GLASS else "metal")
doms, kinds = [], []
for i, p in enumerate(pts):
    fam, kind = material_for(i); d = path(p.x + .01) - path(p.x - .01)
    o = box(f"Domino.{i:02d}", (DT, DW, DH), (p.x, p.y, DH / 2), fam[(i * 2 + i // 3) % len(fam)], .028)
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Quaternion((0, 0, 1), math.atan2(d.y, d.x)); doms.append(o); kinds.append(kind)

# ball: rolls in on keyframes, then physics takes over
R = .5; bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=96, ring_count=48); ball = bpy.context.object; ball.name = "Ball"
for p in ball.data.polygons: p.use_smooth = True
ball.data.materials.append(GOLD[2]); HIT = 24; V = 3.6 / FPS
x_hit = pts[0].x - DT / 2 - R; ball.rotation_mode = "QUATERNION"

# button at the end of the line
BX = END_X + .95; base = box("ButtonBase", (1.15, 1.15, .22), (BX, 0, .11), INKM, .06, 4)
bpy.ops.mesh.primitive_cylinder_add(radius=.4, depth=.2, vertices=96, location=(BX, 0, .28)); btn = bpy.context.object; btn.name = "Button"
bv = btn.modifiers.new("Bevel", "BEVEL"); bv.width = .06; bv.segments = 5
BTN, btn_b = mat("Button", "f2502f", .25, coat=.8, emit="ff5a30"); btn.data.materials.append(BTN)

# ---------------------------------------------------------------- physics
bpy.ops.rigidbody.world_add(); rw = sc.rigidbody_world; rw.substeps_per_frame = 40; rw.solver_iterations = 60; rw.time_scale = float(os.environ.get("TS", .85)); rw.point_cache.frame_end = FRAMES
def rigid(o, kind, shape, mass=1, fr=.35, rest=.05):
    bpy.context.view_layer.objects.active = o; [q.select_set(False) for q in bpy.context.selected_objects]; o.select_set(True)
    bpy.ops.rigidbody.object_add(type=kind); r = o.rigid_body; r.collision_shape = shape; r.mass = mass; r.friction = fr; r.restitution = rest; r.use_margin = True; r.collision_margin = .001
    if kind == "ACTIVE": r.linear_damping = .02; r.angular_damping = .05
    return r
slab = box("FloorCollider", (120, 40, 1), (20, 0, -.5), None, 0); slab.hide_render = True
rigid(slab, "PASSIVE", "BOX", fr=.7); rigid(base, "PASSIVE", "BOX"); rigid(btn, "PASSIVE", "CONVEX_HULL")
for o in doms: rigid(o, "ACTIVE", "BOX", 1)
rb = rigid(ball, "ACTIVE", "SPHERE", 2.2, .5)
for f in range(1, HIT + 1):
    bx = x_hit - (HIT - f) * V; ball.location = (bx, 0, R); ball.rotation_quaternion = Quaternion((0, 1, 0), bx / R); ball.keyframe_insert("location", frame=f); ball.keyframe_insert("rotation_quaternion", frame=f)
rb.kinematic = True; rb.keyframe_insert("kinematic", frame=1); rb.keyframe_insert("kinematic", frame=HIT - 1); rb.kinematic = False; rb.keyframe_insert("kinematic", frame=HIT)
movers = doms + [ball]; rec = {o.name: [] for o in movers}
for f in range(1, FRAMES + 1):
    sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
    for o in movers: rec[o.name].append(o.evaluated_get(dg).matrix_world.copy())
bpy.ops.rigidbody.world_remove(); sc.frame_set(1); bpy.data.objects.remove(slab)

def channelbag(o):
    from bpy_extras import anim_utils
    if not o.animation_data: o.animation_data_create()
    ad = o.animation_data; ad.action = a = bpy.data.actions.new(o.name + "_baked"); ad.action_slot = slot = a.slots.new("OBJECT", o.name)
    return anim_utils.action_ensure_channelbag_for_slot(a, slot)
for o in movers:  # bake: linear keys so motion blur sees the true path
    cb = channelbag(o); prev = None; L, Q = [], []
    for m in rec[o.name]:
        q = m.to_quaternion(); q = -q if prev and prev.dot(q) < 0 else q; prev = q; L.append(m.translation); Q.append(q)
    for path_, data, n in (("location", L, 3), ("rotation_quaternion", Q, 4)):
        for k in range(n):
            fc = cb.fcurves.new(path_, index=k); fc.keyframe_points.add(FRAMES)
            fc.keyframe_points.foreach_set("co", [v for f in range(FRAMES) for v in (f + 1, data[f][k])]); [setattr(kp, "interpolation", "LINEAR") for kp in fc.keyframe_points]; fc.update()

# ---------------------------------------------------------------- when does each one go?
def tilt(m): return math.degrees((m.to_3x3() @ Vector((0, 0, 1))).angle(Vector((0, 0, 1))))
hit = []
for o in doms:
    f = next((f for f, m in enumerate(rec[o.name]) if tilt(m) > 4), None); hit.append(f + 1 if f is not None else None)
last = rec[doms[-1].name]; press = next((f + 1 for f, m in enumerate(last) if tilt(m) > 58), None)
json.dump({"fps": FPS, "ball": HIT, "hits": hit, "kinds": kinds, "x": [p.x for p in pts], "press": press}, open(os.path.join(OUT, "cues.json"), "w"))
print("hits", hit, "press", press, "end x", END_X)
press = press or 175

# ---------------------------------------------------------------- words standing along the way, and the sign
for word, wx, ww in (("physics", 5.2, 6.4), ("materials", 13.6, 8)):  # raised, so the dominoes never cover them
    box("Plinth", (ww, .9, .95), (wx, 4, .475), SET, .05); text(word.title(), word, 1.75, (wx, 4, 1.0), CREAM, .16)
SX, SY, SZ = END_X - 1.2, 4.6, 1.9
text("Sign", "blender", 3.1, (SX, SY, SZ), INKM, .16, .02)
NEON, neon_b = mat("Neon", "ffe9dc", .3, emit="ff5a34"); text("Tube", "blender", 3.1, (SX, SY - .3, SZ), NEON, 0, .036, fill=False)
HALO, halo_b = mat("Halo", "2a2a30", .5, emit="ff3f8e"); text("HaloTube", "blender", 3.1, (SX, SY + .34, SZ), HALO, 0, .05, fill=False).visible_camera = False  # lights the wall, never seen itself
for dx in (-4.2, 4.2): box("Post", (.16, .16, SZ - .1), (SX + dx, SY + .12, (SZ - .1) / 2), INKM, .02)
box("Rail", (9.4, .16, .16), (SX, SY + .12, SZ - .12), INKM, .02)

# ---------------------------------------------------------------- light, and the cue that kills it
def area(name, loc, look, size, energy, color="ffffff"):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "DISK"; l.size = size; l.energy = energy; l.color = srgb(color)[:3]; o = link(bpy.data.objects.new(name, l)); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o, l
lights = []
for name, dx, y, z, size, e, c in (("Key", -5, -5, 9, 5, 1500, "fff1e0"), ("Rim", 6, 6, 8, 4, 1100, "ffe2c4"), ("Fill", 2, -9, 5, 7, 350, "d8f0ff")):
    o, l = area(name, (dx, y, z), (0, 0, .5), size, e, c); lights.append((o, l, e, dx))
w = bpy.data.worlds.new("World"); sc.world = w; bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND"); bg.inputs[0].default_value = srgb("bfe3e6"); 
def key(owner, prop, seq, interp="CONSTANT", index=-1):
    for f, v in seq: setattr(owner, prop, v); owner.keyframe_insert(prop, frame=f)
    ad = owner.id_data.animation_data; from bpy_extras import anim_utils
    for fc in anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot).fcurves: [setattr(k, "interpolation", interp) for k in fc.keyframe_points]
for o, l, e, _ in lights: key(l, "energy", [(1, e), (press + 1, e * .3), (press + 2, e * .55), (press + 3, e * .02)])
key(bg.inputs[1], "default_value", [(1, .32), (press + 1, .15), (press + 3, .05)])
n = press + 8  # neon catches with a flicker
for b_, k_ in ((neon_b, 7), (halo_b, 34)): key(b_.inputs["Emission Strength"], "default_value", [(1, 0), (n, k_ * .45), (n + 1, 0), (n + 4, k_ * .65), (n + 5, k_ * .15), (n + 6, 0), (n + 9, k_)])
key(btn_b.inputs["Emission Strength"], "default_value", [(1, 0), (press + 3, 1.6)])
key(btn, "location", [(1, (BX, 0, .28)), (press, (BX, 0, .28)), (press + 2, (BX, 0, .22))], "LINEAR")

# ---------------------------------------------------------------- camera rides the falling front, then pulls back to the sign
def sm(u): u = min(1, max(0, u)); return u * u * u * (u * (6 * u - 15) + 10)
known = [(h, p) for h, p in zip(hit, pts) if h]
def front(f):
    if f <= known[0][0]: return Vector((x_hit - (HIT - f) * V, 0, 0)) if f < HIT else known[0][1].copy()
    for (a, p), (b, r) in zip(known, known[1:]):
        if a <= f <= b: return p.lerp(r, (f - a) / max(1, b - a))
    return known[-1][1].copy()
raw = [front(f) for f in range(-30, FRAMES + 60)]
def smooth_front(f, s=9):
    ws = [(math.exp(-(k / s) ** 2 / 2), raw[min(len(raw) - 1, max(0, f + 30 + k))]) for k in range(-27, 28)]; W = sum(a for a, _ in ws); return sum((v * a for a, v in ws), Vector()) / W
cd = bpy.data.cameras.new("Cam"); cam = link(bpy.data.objects.new("Cam", cd)); sc.camera = cam; cam.rotation_mode = "QUATERNION"; cd.sensor_width = 36; cd.dof.use_dof = True
prevq = None
for f in range(1, FRAMES + 1):
    p = smooth_front(f); sharp = smooth_front(f, 3); u = f / press
    off = Vector((-2.7, -4.3, 1.35)).lerp(Vector((.6, -6.4, 2.5)), sm(u / .5)).lerp(Vector((-1.8, -5.6, 1.9)), sm((u - .5) / .45))
    pos, look = p + off, p + Vector((.35, .45, .55)); lens = 38
    k = sm((f - (press - 6)) / 46); end = Vector((SX + .3, -9.4, 2.3)) + Vector((-.35, .5, 0)) * ((f - press) / 60)
    pos, look = pos.lerp(end, k), look.lerp(Vector((SX, SY, 2.2)), k)
    cam.location = pos; q = (look - pos).to_track_quat("-Z", "Y"); q = -q if prevq and prevq.dot(q) < 0 else q; prevq = q; cam.rotation_quaternion = q
    cd.lens = lerp = lens + (36 - lens) * k; cd.dof.focus_distance = max(1, ((sharp + Vector((0, 0, .6))) - pos).length * (1 - k) + (Vector((SX, SY - .3, 2.8)) - pos).length * k)
    cd.dof.aperture_fstop = .55 + 1.6 * k
    for o_, pr in ((cam, "location"), (cam, "rotation_quaternion"), (cd, "lens")): o_.keyframe_insert(pr, frame=f)
    cd.dof.keyframe_insert("focus_distance", frame=f); cd.dof.keyframe_insert("aperture_fstop", frame=f)
    for o, l, e, dx in lights:  # the rig travels with the camera
        o.location.x = p.x * (1 - k) + (SX) * k + dx; o.keyframe_insert("location", index=0, frame=f)

# ---------------------------------------------------------------- render settings
c = sc.cycles; c.samples = 10; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
c.max_bounces = 8; c.transmission_bounces = 8; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = 1
r = sc.render; r.resolution_x, r.resolution_y = 1920, 1080; r.use_motion_blur = True; r.motion_blur_shutter = .25; r.use_persistent_data = True
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "domino.blend"), compress=True)
