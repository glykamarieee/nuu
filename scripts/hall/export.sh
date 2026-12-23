#!/bin/sh
# Compresses the rendered frames for the site.
cd "$(dirname "$0")/../.." || exit 1
for k in wide tall; do
  mkdir -p "public/walk/v1/$k"
  ls renders/$k/*.png | xargs -P 6 -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 70 -compression_level 6 "public/walk/v1/$2/$(basename "$1" .png).webp"' _ {} $k
  ffmpeg -v error -y -i "renders/$k/000.png" -q:v 3 "assets/walk-$k.jpg"
done
du -sh public/walk/v1/*
