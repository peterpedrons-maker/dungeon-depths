#!/bin/bash
# abre.sh <sala> <porta> : bancada nova na porta (fecha a antiga)
S=/tmp/claude-0/s/744101831698/scratchpad/steam; cd /home/user/dungeon-depths/apps/sentenca
for p in $(pgrep -f "bancada.mjs [a-z]* $2"); do pkill -P $p; kill -9 $p; done; sleep 1
TRAILER_OUT=${O:-$S/mur/} TW=1280 TH=720 setsid nohup node tools/trailer/steam/bancada.mjs $1 $2 > $S/mur/b$2.log 2>&1 &
for i in $(seq 1 90); do sleep 0.7; grep -q "pronta\|Error" $S/mur/b$2.log && break; done; tail -n 1 $S/mur/b$2.log
