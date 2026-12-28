#!/bin/bash
# sobe.sh <sala>: (re)abre a bancada
cd /tmp/claude-0/s/744101831698/scratchpad/steam/mundo2
kids(){ for c in $(pgrep -P $1); do kids $c; echo $c; done; }
for p in $(pgrep -f "node bench.mjs"); do kill -9 $(kids $p) $p 2>/dev/null; done
TRAILER_OUT=$PWD/ FPS=${FPS:-20} TW=1280 TH=720 setsid nohup node bench.mjs $1 > bench.log 2>&1 < /dev/null &
