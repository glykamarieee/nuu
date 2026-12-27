#!/bin/sh
# Turns renders/v5/stills into the pictures on About, Partner and Visit.
cd "$(dirname "$0")/../.." || exit 1
I=renders/v5/stills
for v in partner upstairs visit about; do ffmpeg -v error -y -i $I/$v.png -q:v 3 assets/view-$v.jpg; done
ffmpeg -v error -y -i $I/plan.png -q:v 4 assets/plan.jpg
ffmpeg -v error -y -i $I/plan.png -vf "transpose=2,scale=1080:1920:flags=lanczos" -q:v 4 assets/plan-tall.jpg # phones see it turned on its side
