#!/usr/bin/env bash
# usage: assemble.sh frames_dir sound.wav out.mp4   (720p frames, light bloom on the neon, scaled to 1080p)
set -euo pipefail
ffmpeg -v error -y -framerate 24 -i "$1/%04d.png" -i "$2" -filter_complex "
[0:v]format=gbrp,scale=1920:1080:flags=lanczos,split[a][b];
[b]colorlevels=rimin=.72:gimin=.6:bimin=.6,scale=480:270,gblur=sigma=14,scale=1920:1080:flags=bicubic,format=gbrp[g];
[a][g]blend=all_mode=screen:all_opacity=.45:enable='gte(n,173)',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" \
 -map "[v]" -map 1:a -frames:v 240 -c:v libx264 -preset slow -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -t 10 -movflags +faststart "$3"
