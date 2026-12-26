#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte; cd $S; pkill -f "node serve9.mjs"; sleep 1; setsid nohup node serve9.mjs > serve9.log 2>&1 &
sleep 8; S=/tmp/claude-0/s/744101831698/scratchpad/c7arte; cd $S; U=http://127.0.0.1:5349/
PORTA=5349 VW=800 VH=450 timeout 900 node p3.mjs P5 entra,perto,giz,le > p5.log 2>&1
PORTA=5349 VW=844 VH=390 TOQUE=1 timeout 700 node p3.mjs T5 perto > t5.log 2>&1
cd /home/user/dungeon-depths/apps/sentenca
for k in 1 2 3; do timeout 900 node tools/verify_colisao.mjs --cap7 --sala 112 --detalhe --url $U > $S/col112.log 2>&1; grep -q "Sala 112" $S/col112.log && break; done
timeout 1500 node tools/verify_c7_jogo.mjs --so pergunta --url $U > $S/jogo_perg.log 2>&1
timeout 1500 node tools/verify_c7_anda.mjs --url $U > $S/anda.log 2>&1
echo fim > $S/r19.fim
