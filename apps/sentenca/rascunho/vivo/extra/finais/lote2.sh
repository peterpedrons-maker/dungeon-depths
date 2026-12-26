#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f lote2.fim
f(){ s=$1; c=$2; shift 2; rm -f $s.json; timeout 1300 node foto.mjs $s "$@" > $s.log 2>&1; [ -f $s.json ] && python3 folha.py $s $c; }
f br 2 conf/braseiro:4 conf/braseiro:10 conf/braseiro:15 conf/museu:8
f folha_absolver 4 nao/juiz:1.6 nao/risco:1.6 nao/risco:3.6 nao/atravessa:1.4 nao/atravessa:5.5 nao/dado:3 nao/dado:6.6 nao/manto:3 nao/manto:5.2 nao/manto:7.4 nao/manto:9.8 nao/chave:1 nao/chave:3.3 nao/sobe:2.5 nao/sobe:8 nao/boca:1.3 nao/boca:2.6 nao/boca:5.8 nao/caderno:1.9 nao/caderno:8.5 nao/caderno:9.8 nao/caderno:14
f folha_absolver_tel 2 nao/juiz:1.6 nao/manto:5.2 nao/sobe:8 nao/boca:1.3 nao/boca:2.6 nao/boca:5.8 nao/caderno:1.9 nao/caderno:9.8 nao/caderno:14 --w=844 --h=390 --touch=1
timeout 1500 node corre.mjs corrida2 nao conf denovo lancar > corridas2.log 2>&1
touch lote2.fim
timeout 1500 node mede.mjs conf nao denovo lancar > mede1.log 2>&1
touch mede1.fim
