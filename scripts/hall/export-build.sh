#!/bin/sh
# Turns the finished pictures from build.sh into the files the site uses.
cd "$(dirname "$0")/../.." || exit 1
I=renders/build; O=public/build/v1; mkdir -p $O/wide $O/tall
for k in wide tall; do ls $I/$k/*.png | xargs -P 6 -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 74 -compression_level 6 "$2/$(basename "$1" .png).webp"' _ {} $O/$k; done
ffmpeg -v error -y -i $I/wide/36.png -q:v 2 assets/build.jpg
for k in wide tall; do ffmpeg -v error -y -i $I/desk-$k.png -q:v 3 assets/desk-$k.jpg; done
