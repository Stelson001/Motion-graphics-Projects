#!/usr/bin/env bash
# Start a painted-animation project: new.sh <folder>
set -euo pipefail
kit="$(cd "$(dirname "$0")/kit" && pwd)"; dest="${1:?usage: new.sh <folder>}"
if [ -e "$dest" ] && [ -n "$(ls -A "$dest")" ]; then echo "$dest is not empty; pick a new folder" >&2; exit 1; fi
mkdir -p "$dest"; cp -r "$kit/." "$dest/"; cd "$dest"
npm ci --ignore-scripts --no-audit --no-fund --loglevel=error
echo "Ready: $dest"
