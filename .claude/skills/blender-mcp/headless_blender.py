# /// script
# requires-python = "==3.13.*"
# dependencies = ["bpy==5.3.1", "mcp-for-blender==2.7.0"]
# ///
"""Blender without a window, serving the MCP for Blender add-on on localhost:9876.

    uv run --script headless_blender.py [scene.blend]

The add-on won't start in background mode because Blender's timers never fire there, so queued commands
would wait forever. This starts its socket server as usual and drains the queue from the main thread instead.
"""
import importlib.util
import os
import socket
import sys
import threading
import time
from pathlib import Path

import bpy

HOST, PORT = "127.0.0.1", int(os.environ.get("BLENDER_PORT", 9876))

if len(sys.argv) > 1:
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(sys.argv[1]))

package = importlib.util.find_spec("blender_mcp").submodule_search_locations[0]
spec = importlib.util.spec_from_file_location("blender_mcp_addon", Path(package) / "bundled" / "addon.py")
addon = importlib.util.module_from_spec(spec)
sys.modules["blender_mcp_addon"] = addon
spec.loader.exec_module(addon)
addon.register()


class HeadlessServer(addon.BlenderMCPServer):
    """EEVEE needs a GPU context and aborts the whole process without one, and it is the default engine of
    every new scene. Put scenes on Cycles before each command so a plain look() can't take Blender down."""

    def execute_command(self, command):
        for scene in bpy.data.scenes:
            if scene.render.engine != "CYCLES":
                scene.render.engine = "CYCLES"
        return super().execute_command(command)


server = HeadlessServer(host=HOST, port=PORT)
listener = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
listener.bind((HOST, PORT))
listener.listen(5)
server.socket, server.running = listener, True
server.server_thread = threading.Thread(target=server._server_loop, args=(listener,), daemon=True)
server.server_thread.start()
bpy.types.blendermcp_server = server
print(f"Headless Blender {bpy.app.version_string} ready on {HOST}:{PORT}", flush=True)

try:
    while server.running:
        server._drain_command_queue()
        time.sleep(0.02)
except KeyboardInterrupt:
    server.stop()
