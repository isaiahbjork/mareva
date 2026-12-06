#!/bin/bash
# Hero film: Pexels 3780164 (1920x1080). The loop starts on a legible frame (oyster open, knife in it): the clip is
# rotated to begin at 4.2 s, slowed to 77 %, graded with tools/grade.txt, then cut three ways:
#   hero-1920.mp4 (1200 px and up), hero-1280.mp4 (768-1199 px), hero-portrait.mp4 (720x1280, cropped on the oyster).
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); SRC="$ROOT/_raw/v3780164-1080.mp4"; OUT="$ROOT/site/public/video"
G=$(cat "$ROOT/tools/grade.txt")
T=$(mktemp -d)
ffmpeg -loglevel error -y -i "$SRC" -filter_complex "[0:v]trim=4.2,setpts=PTS-STARTPTS[a];[0:v]trim=0:4.2,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1,setpts=PTS/0.77,fps=25,$G[v]" -map "[v]" -an -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p "$T/master.mp4"
X="-an -c:v libx264 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart -g 50"
ffmpeg -loglevel error -y -i "$T/master.mp4" -vf "unsharp=5:5:0.45" $X -tune film -crf 21 -maxrate 3.2M -bufsize 6.4M "$OUT/hero-1920.mp4"
ffmpeg -loglevel error -y -i "$T/master.mp4" -vf "scale=1280:720:flags=lanczos,unsharp=5:5:0.35" $X -tune film -crf 23 -maxrate 1.6M -bufsize 3.2M "$OUT/hero-1280.mp4"
ffmpeg -loglevel error -y -i "$T/master.mp4" -vf "crop=608:1080:936:0,scale=720:1280:flags=lanczos,unsharp=5:5:0.5" $X -tune film -crf 23 -maxrate 1.5M -bufsize 3M "$OUT/hero-portrait.mp4"
rm -rf "$T"; ls -la "$OUT"
