#!/bin/bash
# banca.sh sala [porta] : (re)abre a bancada numa sala
P=${2:-5900}; pkill -9 -f "bancada.mjs .* $P" ; sleep 2
export TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/out/
cd /home/user/dungeon-depths/apps/sentenca; setsid nohup node tools/trailer/steam/bancada.mjs $1 $P > /tmp/claude-0/s/744101831698/scratchpad/steam/b$P.log 2>&1 < /dev/null &
timeout 95 bash -c "until grep -q 'pronta\|Error' /tmp/claude-0/s/744101831698/scratchpad/steam/b$P.log; do sleep 1; done"; tail -n 2 /tmp/claude-0/s/744101831698/scratchpad/steam/b$P.log
