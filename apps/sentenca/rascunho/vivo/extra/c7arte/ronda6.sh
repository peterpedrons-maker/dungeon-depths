#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd /home/user/dungeon-depths/apps/sentenca
for s in 110 111; do timeout 700 node tools/verify_colisao.mjs --cap7 --sala $s --detalhe --url http://127.0.0.1:5347/ > $S/col$s.log 2>&1; done
cd $S; timeout 400 node inicio.mjs > inicio.log 2>&1
VW=960 VH=540 timeout 400 node f7.mjs FD descida entrada,t1,boca,k5 > FD2.log 2>&1
echo fim > $S/r11.fim
