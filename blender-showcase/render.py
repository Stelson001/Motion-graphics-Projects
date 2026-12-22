"""Renders domino.blend to PNG frames, skipping finished ones, so it can be stopped and resumed.
usage: render.py domino.blend outdir [first last]"""
import bpy, os, sys, time
blend, out = sys.argv[1:3]; bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend)); s = bpy.context.scene
a, b = map(int, sys.argv[3:5]) if len(sys.argv) > 4 else (s.frame_start, s.frame_end)
s.render.resolution_percentage = 100; s.render.resolution_x, s.render.resolution_y = map(int, os.environ.get("RES", "1280x720").split("x"))
order = sorted(range(a, b + 1), key=lambda f: next(i for i, k in enumerate((16, 8, 4, 2, 1)) if (f - a) % k == 0))  # coarse to fine, so problems show early
os.makedirs(out, exist_ok=True)
for f in order:
    p = os.path.abspath(f"{out}/{f:04d}.png")
    if os.path.exists(p): continue
    t = time.time(); s.frame_set(f); s.render.filepath = p[:-4] + ".part.png"; bpy.ops.render.render(write_still=True); os.rename(s.render.filepath, p)
    print("FRAME", f, round(time.time() - t, 1), flush=True)
