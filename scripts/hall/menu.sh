#!/bin/sh
# Pictures for the Menu page and the Visit header: every dish, every drink, the laid table and the hall at night.
# Remove a file from renders/menu to redo it.
cd "$(dirname "$0")/../.." || exit 1
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"; O=renders/menu; mkdir -p $O
node scripts/drinks.ts > renders/drinks.json
SPP=72 "$B" -b --factory-startup -P scripts/hall/menu.py -- $O renders/drinks.json food drinks > $O/pieces.log 2>&1
[ -f $O/night.png ] || SKY=.016 EXPO=1.15 VIEWS=night "$B" -b --factory-startup -P scripts/hall/hall.py -- $O 2560 1000 72 96 0 > $O/night.log 2>&1
[ -f $O/table.png ] || TABLE=1 BLOOM=.2 EXPO=1.05 "$B" -b --factory-startup -P scripts/hall/hall.py -- $O 3200 1200 72 96 0 > $O/table.log 2>&1
