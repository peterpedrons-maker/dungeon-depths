#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd /home/user/dungeon-depths/apps/sentenca
U=http://127.0.0.1:5349/
for k in 1 2 3; do timeout 900 node tools/verify_colisao.mjs --cap7 --sala 110 --detalhe --url $U > $S/col110b.log 2>&1; grep -q "Sala 110" $S/col110b.log && break; done
for k in 1 2; do timeout 900 node tools/verify_colisao.mjs --cap7 --sala 112 --detalhe --url $U > $S/col112.log 2>&1; grep -q "Sala 112" $S/col112.log && break; done
cd $S; PORTA=5349 VW=960 VH=540 timeout 700 node f7.mjs FD descida entrada,boca,t1,t4 > FD4.log 2>&1
echo fim > $S/r16.fim
