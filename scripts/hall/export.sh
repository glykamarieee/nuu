#!/bin/sh
# Compresses the rendered frames for the site.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p public/walk/v3/wide public/walk/v3/phone
ls renders/v3/wide/*.png | xargs -P 6 -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 72 -compression_level 6 "public/walk/v3/wide/$(basename "$1" .png).webp"' _ {}
# phones get every second frame, made smaller, ending on the last one
for i in $(seq 0 35); do n=$((i * 2)); [ $i = 35 ] && n=71; echo "$(printf %03d $n) $(printf %03d $i)"; done |
  xargs -P 6 -L1 sh -c 'ffmpeg -v error -y -i "renders/v3/tall/$0.png" -vf scale=540:960:flags=lanczos -c:v libwebp -quality 64 -compression_level 6 "public/walk/v3/phone/$1.webp"'
for k in wide tall; do ffmpeg -v error -y -i "renders/v3/$k/000.png" -q:v 3 "assets/walk-$k.jpg"; done
du -sh public/walk/v3/*
