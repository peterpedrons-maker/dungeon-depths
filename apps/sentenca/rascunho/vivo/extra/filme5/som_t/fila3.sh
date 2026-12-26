#!/bin/bash
while pgrep -f "[g]rava.sh esc" >/dev/null; do sleep 1; done
cd /home/user/dungeon-depths/apps/sentenca
for a in "d tudo 1 filme" "lento tudo 1.3 filme"; do set -- $a
HISTORIA=5 SERVIDOR=http://127.0.0.1:5321 nice timeout 600 node tools/conto_audio.mjs /tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/$1 $2 $3 $4 > /tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/$1.log 2>&1; echo FIM $? >> /tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/$1.log; done
