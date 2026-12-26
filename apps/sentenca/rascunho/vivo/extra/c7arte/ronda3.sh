#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/c7arte
cd /home/user/dungeon-depths/apps/sentenca; timeout 1500 node tools/verify_c7_anda.mjs --url http://127.0.0.1:5347/ > $S/anda.log 2>&1
cd $S
VW=960 VH=540 timeout 900 node f7.mjs FD descida entrada,luz,mureta,t1,t2,t3,t4b,t5,t6,v0,v2,k5 > FD.log 2>&1
VW=960 VH=540 timeout 700 node f7.mjs FJ juiz s0,l1,l2,abre,mudos2,larga > FJ.log 2>&1
VW=844 VH=390 TOQUE=1 timeout 400 node f7.mjs TD descida t2,v3 > TD.log 2>&1
VW=844 VH=390 TOQUE=1 timeout 400 node f7.mjs TJ juiz l1,concha > TJ.log 2>&1
echo fim > r8.fim
