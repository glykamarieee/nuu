#!/bin/sh
# Turns renders/v5/stills into the pictures on About, Partner and Visit.
cd "$(dirname "$0")/../.." || exit 1
I=renders/v5/stills; C=public/column/v2; mkdir -p $C # change the folder name (here and in components/Grow.tsx) whenever the column changes
for v in partner upstairs visit about; do ffmpeg -v error -y -i $I/$v.png -q:v 3 assets/view-$v.jpg; done
ffmpeg -v error -y -i $I/plan.png -q:v 4 assets/plan.jpg
ffmpeg -v error -y -i $I/plan.png -vf "transpose=2,scale=1080:1920:flags=lanczos" -q:v 4 assets/plan-tall.jpg # phones see it turned on its side
ls $I/column/*.png | xargs -P "${JOBS:-6}" -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 78 -compression_level 6 "public/column/v2/$(basename "$1" .png).webp"' _ {}
ffmpeg -v error -y -i $I/column/47.png -c:v libwebp -quality 84 -compression_level 6 assets/column.webp
