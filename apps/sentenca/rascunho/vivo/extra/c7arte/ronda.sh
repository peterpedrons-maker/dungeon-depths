#!/bin/bash
# ronda.sh <n> <vistas descida> <vistas juiz> <cenas>
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte; 
for c in $4; do timeout 800 node cena7.mjs $c > cena_$c.log 2>&1; done
[ -n "$2" ] && timeout 700 node f7.mjs d$1 descida $2 > d$1.log 2>&1
[ -n "$3" ] && timeout 500 node f7.mjs j$1 juiz $3 > j$1.log 2>&1
echo fim > r$1.fim
