#!/usr/bin/env bash
# Renders pixelfx-showcase.mp4. Needs node, ffmpeg and python3 with numpy.
set -euo pipefail
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
node show.mjs "$T/a.mp4" 0 7.3 & A=$!
node show.mjs "$T/b.mp4" 7.3 10 & B=$!
wait $A; python3 soundtrack.py "$T/s.wav"; wait $B
printf "file '%s'\nfile '%s'\n" "$T/a.mp4" "$T/b.mp4" > "$T/l.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$T/l.txt" -i "$T/s.wav" -c:v copy -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 256k -t 10 -movflags +faststart pixelfx-showcase.mp4
