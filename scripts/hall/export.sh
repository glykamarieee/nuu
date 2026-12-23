#!/bin/sh
# Compresses the rendered frames for the site.
cd "$(dirname "$0")/../.." || exit 1
for k in wide tall; do
  mkdir -p "public/walk/v3/$k"
  ls renders/v3/$k/*.png | xargs -P 6 -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 72 -compression_level 6 "public/walk/v3/$2/$(basename "$1" .png).webp"' _ {} $k
  ffmpeg -v error -y -i "renders/v3/$k/000.png" -q:v 3 "assets/walk-$k.jpg"
done
du -sh public/walk/v3/*
