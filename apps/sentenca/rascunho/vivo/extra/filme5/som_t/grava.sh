#!/bin/bash
# espera a vez no navegador (até ~10 min) e grava as camadas pedidas
D=/tmp/claude-0/s/744101831698/scratchpad/filme5/som_t
for k in $(seq 1 200); do ps -eo args | grep -q "^/opt/pw-browsers.*real --font\|^/opt/pw-browsers.*real --headless\|^/opt/pw-browsers.*real --all" || break; sleep 3; done
cd /home/user/dungeon-depths/apps/sentenca
HISTORIA=5 SERVIDOR=http://127.0.0.1:5321 nice timeout 600 node tools/conto_audio.mjs $D/$1 $2 ${3:-1} ${4:-filme} > $D/$1.log 2>&1
echo FIM $? >> $D/$1.log
