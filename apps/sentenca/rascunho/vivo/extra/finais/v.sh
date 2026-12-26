#!/bin/bash
# v.sh <saida> <cols> final/plano:seg... : fotografa (na fila dos navegadores) e monta a folha
cd /tmp/claude-0/s/744101831698/scratchpad/finais; s=$1; c=$2; shift 2
rm -f $s.json; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout ${TMO:-900} node foto.mjs $s "$@" > $s.log 2>&1; cat $s.log; [ -f $s.json ] && python3 folha.py $s $c
