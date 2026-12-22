# Blender sample: domino run

A 10-second film made with the `blender-mcp` skill. The dominoes are a real rigid-body simulation, baked to keyframes;
the soundtrack is synthesised from the simulation's own contact times (`cues.json`).

```bash
B="uv run --no-project --python 3.13 --with bpy==5.3.1 python"
DOMINO_OUT=/tmp/domino $B scene.py                      # builds domino.blend and cues.json (seconds)
$B render.py /tmp/domino/domino.blend /tmp/domino/frames # about 30 min on 4 CPU cores; resumable; RES=1920x1080 for full size
cp /tmp/domino/cues.json . && uv run --no-project --with numpy python sound.py /tmp/domino/sound.wav
./assemble.sh /tmp/domino/frames /tmp/domino/sound.wav domino.mp4
```

The film was rendered at 1280x720 and scaled up to 1080p, 24 fps. Font: Bricolage Grotesque (SIL OFL, see `bricolage-LICENSE.txt`).
