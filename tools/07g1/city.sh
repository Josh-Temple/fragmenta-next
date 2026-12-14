#!/usr/bin/env bash
# From repository root. Requires g++, ffmpeg with libwebp/libx264
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 -std=c++17 tools/07g1/city.cpp -o "$tmp/city"
cd docs/phase-07g1
encode(){
    ffmpeg -v error -y -threads 1 -filter_threads 1 -f rawvideo -pix_fmt rgb24 -s "$1" -r 24 -i - -vf "scale=$2:flags=lanczos" -threads 1 "${@:3}"
}
"$tmp/city" 7680 4320 0 1 0 1 0 0 | encode 7680x4320 3840:2160 -quality 92 city.webp
"$tmp/city" 2160 3840 0 1 0 1 0 0 | encode 2160x3840 1080:1920 -quality 91 city-phone.webp
for variant in 1 2 3 0; do
    "$tmp/city" 1920 1080 0 1 0 1 0 "$variant" | encode 1920x1080 960:540 "$tmp/$variant.png"
done
montage "$tmp"/{1,2,3,0}.png -tile 2x2 -geometry +1+1 -background '#111a22' -quality 90 city-studies.webp
for ((i=0;i<144;i++)); do
    "$tmp/city" 1920 1080 0 1 0 1 "$(awk -v i=$i 'BEGIN{print i/24}')" 0
done | encode 1920x1080 1280:720 -pix_fmt yuv420p -c:v libx264 -preset fast -crf 18 -movflags +faststart city.mp4
