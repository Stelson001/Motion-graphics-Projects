---
name: blender-mcp
description: Build, animate and render 3D scenes in Blender through the MCP for Blender server (the "blender" MCP tools), either in the user's own open Blender or in a headless Blender in a cloud session. Use when the user asks for Blender, a .blend file, 3D modelling, realistic or ray-traced renders, product shots, rigging, retopology, or 3D motion graphics rendered with Cycles.
---

# Blender through MCP

Uses [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) 2.7.0 (GPL-3.0-or-later), configured as the
`blender` server in the project's `.mcp.json`. For browser-based 3D use the `threejs` skill instead.

## Connect

1. Find the tools with ToolSearch (`blender`) if they aren't loaded, then call `get_addon_status`.
2. Not connected, on the user's computer: they need Blender open with the add-on. They run `uvx mcp-for-blender install-addon`
   once, enable "MCP for Blender" in Preferences > Add-ons, then reopen Blender.
3. Not connected, in a cloud session (no screen): start headless Blender as a background task and wait for
   `Headless Blender ... ready` before calling tools. The first start downloads about 400 MB.

```bash
uv run --script .claude/skills/blender-mcp/headless_blender.py
```

Pass a `.blend` path to open it. Stop it by its task id when finished.

## Headless limits

- **Cycles only.** Never set the engine to EEVEE and render: without a GPU driver it kills Blender and unsaved work.
- `look` works with its default `rendered` shading. `solid`, `material`, `wireframe` and `xray` need a window.
- Operators needing a viewport area fail. Prefer `bpy.data` over `bpy.ops`.
- Save often with `bpy.ops.wm.save_as_mainfile(filepath=...)`: the scene exists only in that process.

## Work

- `execute_blender_code` in small steps, printing what you need; `get_scene_info` for facts; `look` to check visually.
- Use `look(mode="frames", view="camera")` to judge motion, `mode="angles"` to judge a model.
- The package ships guides (bpy, scene, materials, animation, rigging, retopology, level-design). Read the relevant one:

```bash
uvx --python 3.13 --from mcp-for-blender@2.7.0 python -c "from blender_mcp import guides; print(guides.get('animation'))"
```

- Final animation: render a PNG sequence, then encode with ffmpeg. Time one frame first and choose samples, denoising and
  resolution from it. Set easing deliberately; default Bezier on everything looks generic.

## Safety and cost

- The server runs any Python it is given, with no authentication. Keep it on localhost.
- Telemetry is disabled in `.mcp.json` (`DISABLE_TELEMETRY`). Leave it so, and never turn on consent for the user: it
  uploads prompts, code and screenshots that may be used for AI training.
- `generate_3d`, `rig_model`, `generate_gaussian_world`, `generate_image`, `generate_video` and `render_cloud` use paid
  third-party services and send them content. They are off by default; ask before using or setting them up.
- Poly Haven, Sketchfab and Poly Pizza assets are off until enabled in the add-on, and need their hosts allowed in a
  cloud session. Check an asset's licence before commercial use.
