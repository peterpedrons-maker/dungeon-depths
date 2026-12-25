#!/bin/bash
cd /home/user/dungeon-depths/apps/sentenca
for c in "fotos /tmp/claude-0/s/744101831698/scratchpad/s1314/fotos.mjs PD" "col107 tools/verify_colisao.mjs --cap6 --sala 107 --url http://127.0.0.1:5321/" "col108 tools/verify_colisao.mjs --cap6 --sala 108 --url http://127.0.0.1:5321/" "maos tools/verify_c6_maos.mjs --sala PC" "nem tools/verify_c6_jogo.mjs --sala nemninguem" "passo2 tools/verify_c6_jogo.mjs --sala passocurto"; do
  set -- $c; n=$1; shift; a=("$@"); a=("${a[@]/#PC/Passo Curto}"); a=("${a[@]/#PD//tmp/claude-0/s/744101831698/scratchpad/s1314}")
  /tmp/claude-0/s/744101831698/scratchpad/s1314/fila.sh $n node "${a[@]}"
done
