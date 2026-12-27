#!/bin/sh
# Renders both walks into renders/v5/, then saves how far away everything is. Safe to stop and start again: finished frames are skipped.
cd "$(dirname "$0")/../.." || exit 1
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
mkdir -p renders/v5
run() { "$B" -b --factory-startup -P scripts/hall/hall.py -- "$@"; }
order() { node -e 'const n=+process.argv[1],s=new Set([0,n>>1,n-1]);for(const k of [8,4,2,1])for(let i=0;i<n;i+=k)s.add(i);console.log([...s].join())' "$1"; }
run renders/v5/tall 720 1280 40 72 0,36,71 > renders/v5/first.log 2>&1      # phone framing, to look at early
run renders/v5/wide 1600 900 40 96 "$(order 96)" > renders/v5/wide.log 2>&1
run renders/v5/tall 720 1280 40 72 "$(order 72)" > renders/v5/tall.log 2>&1
HAZE=0 DEPTH=1 run renders/v5/zwide 800 450 1 96 "$(order 96)" > renders/v5/zwide.log 2>&1
HAZE=0 DEPTH=1 run renders/v5/ztall 360 640 1 72 "$(order 72)" > renders/v5/ztall.log 2>&1
