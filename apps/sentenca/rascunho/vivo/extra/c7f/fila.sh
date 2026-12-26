#!/bin/bash
# fila.sh <nome>=<args> ... : um caso por corrida, um navegador de cada vez
cd /home/user/dungeon-depths/apps/sentenca
D=/tmp/claude-0/s/744101831698/scratchpad
for q in "$@"; do n=${q%%=*}; a=${q#*=}
  $D/vez.sh timeout 2400 node tools/verify_c7_jogo.mjs $a > $D/c7f/$n.log 2>&1; echo "saiu $?" >> $D/c7f/$n.log; done
