#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd /home/user/dungeon-depths/apps/sentenca
for s in 111 110; do for k in 1 2 3; do timeout 700 node tools/verify_colisao.mjs --cap7 --sala $s --detalhe --url http://127.0.0.1:5347/ > $S/col$s.log 2>&1; grep -q "Sala $s" $S/col$s.log && break; done; done
echo fim > $S/r12.fim
