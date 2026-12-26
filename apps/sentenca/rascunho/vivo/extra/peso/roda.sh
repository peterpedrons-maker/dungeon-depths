#!/bin/bash
# repete até não faltar: roda.sh <porta> <ap> <ir> <saida> <filtro> [passo] [yaws]
for k in 1 2 3 4 5 6 7 8; do /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 560 nice node varre.mjs "$@" 2>&1 | tee -a m/log.txt | tail -1 | grep -q "falta nada" && break; done
