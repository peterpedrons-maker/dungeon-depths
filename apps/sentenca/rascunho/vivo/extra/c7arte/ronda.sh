#!/bin/bash
# ronda.sh <n> <vistas da descida> <vistas do juiz> : tudo num lugar só da fila
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte; 
[ -n "$2" ] && timeout 600 node f7.mjs d$1 descida $2 > d$1.log 2>&1
[ -n "$3" ] && timeout 500 node f7.mjs j$1 juiz $3 > j$1.log 2>&1
echo fim > r$1.fim
