#!/bin/bash
# px.sh <pc|cel> <ir> <lista> <saida> <pasta> : repete até não faltar
cd /tmp/claude-0/s/744101831698/scratchpad/peso; export PORTA=5395
for k in 1 2 3 4 5 6 7 8 9; do /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 560 node pixel.mjs "$@" 2>&1 | tee -a foto5/px.log | tail -1 | grep -q "falta nada" && break; done
echo "FEITO $1 $2" >> foto5/px.log
