#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte; cd $S; pkill -f "node serve9.mjs"; sleep 1; setsid nohup node serve9.mjs > serve9.log 2>&1 &
sleep 8; S=/tmp/claude-0/s/744101831698/scratchpad/c7arte; cd $S; U=http://127.0.0.1:5349/; Q=../vez.sh; rm -f fim.fim
PORTA=5349 VW=800 VH=450 $Q timeout 1500 node p3.mjs F1 entra,ela,perto,mao > f1.log 2>&1
TS=2.6 LADO=9 PORTA=5349 VW=844 VH=390 TOQUE=1 $Q timeout 900 node p3.mjs FT ela,mao > ft.log 2>&1
cd /home/user/dungeon-depths/apps/sentenca
$Q=x 2>/dev/null
V=/tmp/claude-0/s/744101831698/scratchpad/vez.sh
for k in 1 2 3; do $V timeout 900 node tools/verify_colisao.mjs --cap7 --sala 112 --detalhe --url $U > $S/col112.log 2>&1; grep -q "Sala 112" $S/col112.log && break; done
$V timeout 1500 node tools/verify_c7_jogo.mjs --so pergunta --url $U > $S/jogo_perg.log 2>&1
echo fim > $S/fim.fim
