#!/bin/bash
# rod.sh <historia> <nome> <camadas> [esc] [variante] [servidor] [pasta]
W=/tmp/claude-0/s/744101831698/scratchpad/hist4/som/w; rm -f $W/r.fim
cd ${7:-/home/user/dungeon-depths/apps/sentenca}
HISTORIA=$1 SERVIDOR=${6:-http://127.0.0.1:5321} setsid nohup sh -c "node tools/conto_audio.mjs $W/$2 $3 ${4:-1} $5 > $W/r.log 2>&1; echo \$? > $W/r.fim" >/dev/null 2>&1 &
for i in $(seq 20); do sleep 5; [ -f $W/r.fim ] && break; done; cat $W/r.log
