#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"/../..
d=docs/phase-07g1
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -std=c++17 -O3 tools/07g1/landscape.cpp -o "$tmp/land"
still() {
  "$tmp/land" "$1" "$2" "${@:4}" | convert -size "${1}x${2}" -depth 8 rgb:- -quality 91 "$3"
}
still 3840 2160 "$d/landscape.webp" 0 1 0 1 0 0
still 1080 1920 "$d/landscape-phone.webp" 0 1 0 1 0 0
still 960 540 "$tmp/1.png" 0 1 0 1 0 1
still 960 540 "$tmp/2.png" 0 1 0 1 0 2
still 960 540 "$tmp/3.png" 0 1 .75 .7 0 0
still 960 540 "$tmp/4.png" -.7 1.2 -.35 1.3 0 0
still 960 540 "$tmp/5.png" .45 .83 .2 1 0 0
still 960 540 "$tmp/6.png" 0 1 0 1 0 0
montage "$tmp"/*.png -tile 2x3 -geometry +2+2 -background '#162536' -quality 89 "$d/landscape-studies.webp"
for i in {0..99}; do
  "$tmp/land" 960 540 0 1 0 1 "$(awk "BEGIN{print $i/20}")" 0
done | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 960x540 -r 20 -i - -c:v libx264 -crf 19 -threads 1 -preset fast -pix_fmt yuv420p -movflags faststart "$d/landscape.mp4"
