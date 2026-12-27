#!/bin/sh
# Compresses the rendered frames for the site.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p public/walk/v5/wide/near public/walk/v5/light/near public/walk/v5/phone/near
ls renders/v5/wide/*.png | xargs -P "${JOBS:-6}" -I{} sh -c 'ffmpeg -v error -y -i "$1" -c:v libwebp -quality 72 -compression_level 6 "public/walk/v5/wide/$(basename "$1" .png).webp"' _ {}
# older computers and phones skip every other early frame, where little moves (inSet in lib/walk.ts)
LIGHT="$(seq -f %03g 0 2 56) $(seq -f %03g 57 95)"; PHONE="$(seq -f %03g 0 2 44) $(seq -f %03g 45 71)"
printf '%s\n' $LIGHT | xargs -P "${JOBS:-6}" -I{} ffmpeg -v error -y -i "renders/v5/wide/{}.png" -vf scale=1120:630:flags=lanczos -c:v libwebp -quality 66 -compression_level 6 "public/walk/v5/light/{}.webp"
printf '%s\n' $PHONE | xargs -P "${JOBS:-6}" -I{} ffmpeg -v error -y -i "renders/v5/tall/{}.png" -vf scale=540:960:flags=lanczos -c:v libwebp -quality 64 -compression_level 6 "public/walk/v5/phone/{}.webp"
# how near everything is (see lib/glide.ts), and where the camera stood
near() { ffmpeg -v error -y -f rawvideo -pix_fmt gray -s "$2" -i "renders/v5/z$1/$3.gray" -c:v libwebp -quality 82 -compression_level 6 "public/walk/v5/$4.webp"; }
for i in $(seq 0 95); do n=$(printf %03d $i); near wide 800x450 $n wide/near/$n; done
for n in $LIGHT; do near wide 800x450 $n light/near/$n; done
for n in $PHONE; do near tall 360x640 $n phone/near/$n; done
node -e 'const f=require("fs"),r=k=>JSON.parse(f.readFileSync("renders/v5/z"+k+"/cams.json"));f.writeFileSync("data/cams.json",JSON.stringify({wide:r("wide"),tall:r("tall")}))'
for k in wide tall; do ffmpeg -v error -y -i "renders/v5/$k/000.png" -q:v 3 "assets/walk-$k.jpg"; done
du -sh public/walk/v5/*
