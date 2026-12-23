#!/bin/sh
# Renders both walks into renders/. Safe to stop and start again: finished frames are skipped.
cd "$(dirname "$0")/../.." || exit 1
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
order() { node -e 'const n=+process.argv[1],s=new Set([0,n>>1,n-1]);for(const k of [8,4,2,1])for(let i=0;i<n;i+=k)s.add(i);console.log([...s].join())' "$1"; }
"$B" -b --factory-startup -P scripts/hall/hall.py -- renders/tall 720 1280 28 72 0 > renders/first.log 2>&1
"$B" -b --factory-startup -P scripts/hall/hall.py -- renders/wide 1600 900 28 96 "$(order 96)" > renders/wide.log 2>&1
"$B" -b --factory-startup -P scripts/hall/hall.py -- renders/tall 720 1280 28 72 "$(order 72)" > renders/tall.log 2>&1
