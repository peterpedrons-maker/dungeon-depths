#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd /home/user/dungeon-depths/apps/sentenca
for k in 1 2 3; do timeout 900 node tools/verify_colisao.mjs --cap7 --sala 110 --detalhe --url http://127.0.0.1:5347/ > $S/col110.log 2>&1; grep -q "Sala 110" $S/col110.log && break; done
timeout 900 node tools/verify_colisao.mjs --cap7 --sala 111 --detalhe --url http://127.0.0.1:5347/ > $S/col111.log 2>&1
timeout 1500 node tools/verify_c7_anda.mjs --url http://127.0.0.1:5347/ > $S/anda.log 2>&1
cd $S; VW=960 VH=540 timeout 700 node f7.mjs FD descida entrada,boca,t1,t4 > FD3.log 2>&1
echo fim > $S/r15.fim
