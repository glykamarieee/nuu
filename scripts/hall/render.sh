#!/bin/sh
# Renders both walks into renders/v4/. Safe to stop and start again: finished frames are skipped.
cd "$(dirname "$0")/../.." || exit 1
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
mkdir -p renders/v4
order() { node -e 'const n=+process.argv[1],s=new Set([0,n>>1,n-1]);for(const k of [8,4,2,1])for(let i=0;i<n;i+=k)s.add(i);console.log([...s].join())' "$1"; }
"$B" -b --factory-startup -P scripts/hall/hall.py -- renders/v4/tall 720 1280 40 72 0,36,71 > renders/v4/first.log 2>&1      # phone framing, to look at early
"$B" -b --factory-startup -P scripts/hall/hall.py -- renders/v4/wide 1600 900 40 96 "$(order 96)" > renders/v4/wide.log 2>&1
"$B" -b --factory-startup -P scripts/hall/hall.py -- renders/v4/tall 720 1280 40 72 "$(order 72)" > renders/v4/tall.log 2>&1
