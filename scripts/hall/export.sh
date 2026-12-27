#!/bin/sh
# Compresses the rendered frames for the site.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p public/walk/v4/wide public/walk/v4/light public/walk/v4/phone
ls renders/v4/wide/*.png | xargs -P "${JOBS:-6}" -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 72 -compression_level 6 "public/walk/v4/wide/$(basename "$1" .png).webp"' _ {}
# older computers get every second frame, made smaller
for i in $(seq 0 47); do n=$((i * 2)); [ $i = 47 ] && n=95; echo "$(printf %03d $n) $(printf %03d $i)"; done |
  xargs -P "${JOBS:-6}" -L1 sh -c 'ffmpeg -v error -y -i "renders/v4/wide/$0.png" -vf scale=1120:630:flags=lanczos -c:v libwebp -quality 66 -compression_level 6 "public/walk/v4/light/$1.webp"'
# phones get every second frame, made smaller, ending on the last one
for i in $(seq 0 35); do n=$((i * 2)); [ $i = 35 ] && n=71; echo "$(printf %03d $n) $(printf %03d $i)"; done |
  xargs -P "${JOBS:-6}" -L1 sh -c 'ffmpeg -v error -y -i "renders/v4/tall/$0.png" -vf scale=540:960:flags=lanczos -c:v libwebp -quality 64 -compression_level 6 "public/walk/v4/phone/$1.webp"'
for k in wide tall; do ffmpeg -v error -y -i "renders/v4/$k/000.png" -q:v 3 "assets/walk-$k.jpg"; done
du -sh public/walk/v4/*
