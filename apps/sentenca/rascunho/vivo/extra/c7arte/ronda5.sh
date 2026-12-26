#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd $S; timeout 400 node inicio.mjs > inicio.log 2>&1
cd /home/user/dungeon-depths/apps/sentenca
for s in 110 111; do timeout 700 node tools/verify_colisao.mjs --cap7 --sala $s --url http://127.0.0.1:5347/ > $S/col$s.log 2>&1; done
echo fim > $S/r10.fim
