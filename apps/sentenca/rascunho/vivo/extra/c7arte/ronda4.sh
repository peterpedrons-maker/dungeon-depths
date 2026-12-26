#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd /home/user/dungeon-depths/apps/sentenca; timeout 1500 node tools/verify_c7_anda.mjs --url http://127.0.0.1:5347/ > $S/anda.log 2>&1
cd $S
VW=960 VH=540 timeout 900 node f7.mjs FJ juiz s0,l1,l2,abre,mudos2,larga > FJ.log 2>&1
echo fim > r9.fim
