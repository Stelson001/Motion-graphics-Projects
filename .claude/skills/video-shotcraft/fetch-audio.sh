#!/usr/bin/env bash
# Get the 5 music tracks and the Ink Press template's 11 sounds. They are not in this repo: their licences cover use in a video,
# not re-sharing the files, and some sources are unconfirmed (see the ATTRIBUTION.md files). Git ignores them.
# usage: bash fetch-audio.sh [music|template|all]
set -euo pipefail
cd "$(dirname "$0")"; base=https://raw.githubusercontent.com/Vincentwei1021/video-shotcraft/ea1eaab4ede71761e7c12ae0ddfb00d364e845b0
get() { for f in "${@:2}"; do [ -s "$1/$f.mp3" ] || { curl -fsSL --retry 3 "$base/$1/$f.mp3" -o "$1/$f.part" && mv "$1/$f.part" "$1/$f.mp3"; }; done; echo "$1: $(ls "$1"/*.mp3 | wc -l) files"; }
what=${1:-all}; mkdir -p assets/audio/bgm template/public/audio
case $what in music|template|all) ;; *) echo "usage: fetch-audio.sh [music|template|all]"; exit 1;; esac
[ "$what" = template ] || get assets/audio/bgm bgm-tech-house cat-walk g-eazy-nba-type house-vibez tonight-hiphop
[ "$what" = music ] || get template/public/audio click-camera impact-cine keyboard pop riser-cine sparkle swoosh-quick transition-snap transition-soft whoosh-big whoosh-fast
