#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f lote.fim
f(){ s=$1; c=$2; shift 2; rm -f $s.json; timeout 1300 node foto.mjs $s "$@" > $s.log 2>&1; [ -f $s.json ] && python3 folha.py $s $c; }
f ab2 2 nao/juiz:1.6 nao/boca:1.6 nao/boca:2.6 nao/boca:5.8 nao/caderno:1.9 nao/caderno:8.5 nao/caderno:9.8 nao/caderno:14
f br 2 conf/braseiro:4 conf/braseiro:10 conf/braseiro:15 conf/museu:8
timeout 1500 node prep.mjs nao conf denovo lancar > prep2.log 2>&1
touch lote.fim
