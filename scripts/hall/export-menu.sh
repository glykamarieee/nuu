#!/bin/sh
# Turns renders/menu into the pictures on the Menu page and the Visit header. Change v1/v2 here and in lib/shot.ts when the pictures change.
cd "$(dirname "$0")/../.." || exit 1
I=renders/menu; mkdir -p public/plates/v1/s public/glass/v2/s
one() { ls $I/$1/*.png | xargs -P "${JOBS:-6}" -I{} sh -c 'n=$(basename "$1" .png); ffmpeg -v error -y -i "$1" -c:v libwebp -quality 84 -compression_level 6 "public/$2/$n.webp" -vf "scale=$3:-1:flags=lanczos" -c:v libwebp -quality 82 -compression_level 6 "public/$2/s/$n.webp"' _ {} $2 $3; }
one food plates/v1 360
one drinks glass/v2 260
for v in table:menu-table night:visit-night; do [ -f $I/${v%:*}.png ] && ffmpeg -v error -y -i $I/${v%:*}.png -q:v 2 assets/${v#*:}.jpg; done
