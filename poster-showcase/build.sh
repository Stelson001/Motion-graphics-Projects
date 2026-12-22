#!/usr/bin/env bash
# usage: build.sh [workdir]
set -euo pipefail; cd "$(dirname "$0")"; W=${1:-$(mktemp -d)}; mkdir -p "$W"
uv run --no-project --with numpy python soundtrack.py "$W/audio.wav" & node render.cjs "$W/frames"; wait
ffmpeg -v error -y -framerate 60 -i "$W/frames/%04d.jpg" -i "$W/audio.wav" -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -t 10 -movflags +faststart out-of-frame.mp4
