#!/bin/sh
# The hall raising its own columns (About page) and the letter table (Visit page). Skips finished pictures; remove a file to redo it.
cd "$(dirname "$0")/../.." || exit 1
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"; O=renders/build; mkdir -p $O/wide $O/tall
BUILD=1 "$B" -b --factory-startup -P scripts/hall/hall.py -- $O/wide 1600 900 36 96 0 > $O/wide.log 2>&1
BUILD=1 LENS=17 AIM=3.9 PICK=0,3,6,9,12,15,18,21,24,27,30,33,35,36 "$B" -b --factory-startup -P scripts/hall/hall.py -- $O/tall 800 1000 36 96 0 > $O/tall.log 2>&1
# the table behind the letter on the Visit page
[ -f $O/desk-tall.png ] || "$B" -b --factory-startup -P scripts/hall/menu.py -- $O renders/drinks.json desk > $O/desk.log 2>&1
