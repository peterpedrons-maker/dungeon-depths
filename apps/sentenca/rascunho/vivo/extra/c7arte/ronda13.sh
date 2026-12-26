#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte; pkill -f "node serve9.mjs"; sleep 1; setsid nohup node serve9.mjs > serve9.log 2>&1 &
sleep 8; cd /tmp/claude-0/s/744101831698/scratchpad/c7arte
PORTA=5349 VW=800 VH=450 timeout 900 node p3.mjs P5 entra,meio,ela,perto,montes,giz,le,mao > p5.log 2>&1
PORTA=5349 VW=844 VH=390 TOQUE=1 timeout 700 node p3.mjs T5 entra,perto > t5.log 2>&1
echo fim > r18.fim
