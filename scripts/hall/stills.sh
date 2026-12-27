#!/bin/sh
# The other pictures of the hall: the seats, About, the floor plan and the growing column. Remove a file from renders/v5/stills to redo it.
cd "$(dirname "$0")/../.." || exit 1
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"; O=renders/v5/stills; mkdir -p $O
for v in partner upstairs visit about; do [ -f $O/$v.png ] || VIEWS=$v "$B" -b --factory-startup -P scripts/hall/hall.py -- $O 1920 1080 72 96 0 > $O/$v.log 2>&1; done
[ -f $O/plan.png ] || PLAN=1 "$B" -b --factory-startup -P scripts/hall/hall.py -- $O 2560 1440 72 96 0 > $O/plan.log 2>&1
"$B" -b --factory-startup -P scripts/hall/props.py -- $O column > $O/column.log 2>&1
