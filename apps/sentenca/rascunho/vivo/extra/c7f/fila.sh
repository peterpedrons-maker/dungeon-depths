#!/bin/bash
# fila.sh <nome>=<args> ... : um caso por corrida, um navegador de cada vez
cd /home/user/dungeon-depths/apps/sentenca
D=/tmp/claude-0/s/744101831698/scratchpad
for q in "$@"; do n=${q%%=*}; a=${q#*=}
  # (só com 6 GB livres e sem mais nenhum verificador de navegador a correr)
  while [ $(free -m | awk 'NR==2{print $7}') -lt 6500 ] || pgrep -x node -a | grep -v 'claude\|vite' | grep -q 'tools/verify_c[0-9]_\(jogo\|anda\|salvo\|giz\|maos\)'; do sleep 3; done
  $D/vez.sh timeout 2400 node tools/verify_c7_jogo.mjs $a > $D/c7f/$n.log 2>&1; echo "saiu $?" >> $D/c7f/$n.log; done
