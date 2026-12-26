#!/bin/bash
# corre num lugar só da fila, um navegador de cada vez
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f tudo.fim
f(){ s=$1; c=$2; shift 2; rm -f $s.json; timeout 1300 node foto.mjs $s "$@" > $s.log 2>&1; [ -f $s.json ] && python3 folha.py $s $c; }
f folha_repetir 4 denovo/juiz:2 denovo/dado:3 denovo/escreve:2 denovo/boca:1.6 denovo/paratras:2 denovo/giz:0.8 denovo/giz:4.5 denovo/cai:1 denovo/cai:3.5 denovo/poco:3 denovo/capuz:3 denovo/capuz:9 denovo/perguntas:2 denovo/perguntas:6 denovo/lanca:2 denovo/lanca:5.4
f folha_cumprir 4 conf/juiz:2.4 conf/dado:3.5 conf/pousa:1.4 conf/pousa:5.6 conf/giz:1 conf/giz:3.8 conf/sombras:2.5 conf/sombras:6 conf/volta:2 conf/volta:6.5 conf/museu:3 conf/museu:8 conf/braseiro:4 conf/braseiro:7.3 conf/braseiro:10 conf/braseiro:15
f folha_absolver 4 nao/juiz:1.6 nao/risco:1.6 nao/risco:3.6 nao/atravessa:1.4 nao/atravessa:5.5 nao/dado:3 nao/dado:6.6 nao/manto:3 nao/manto:5.2 nao/manto:7.4 nao/manto:9.8 nao/chave:1 nao/chave:3.3 nao/sobe:2.5 nao/sobe:8 nao/boca:1.6 nao/boca:5.8 nao/caderno:1.9 nao/caderno:8.5 nao/caderno:14
f folha_secreto 4 lancar/le:2.8 lancar/salta:1.9 lancar/salta:2.95 lancar/salta:5.8 lancar/giz:0.9 lancar/giz:4.5 lancar/juiz:0.4 lancar/juiz:3.6 lancar/conta:2.4 lancar/portas:3 lancar/caderno:1.6 lancar/caderno:4.9 lancar/cubo:2.3 lancar/cubo:3.3 lancar/cubo:5.6 lancar/cubo:7.3 lancar/rola:0.6 lancar/rola:2.2 lancar/rola:4.9 lancar/rola:8 lancar/rola:12.4 lancar/ponto:2.4 lancar/ponto:3.7 lancar/queda:2 lancar/acorda:5 lancar/folha:5 lancar/folha:12.4 lancar/folha:14.2
f tel 2 denovo/giz:4.5 denovo/capuz:9 conf/sombras:6 conf/museu:8 conf/braseiro:15 nao/manto:5.2 nao/boca:5.8 nao/caderno:14 lancar/salta:1.9 lancar/caderno:4.9 lancar/rola:12.4 lancar/folha:5 --w=844 --h=390 --touch=1
touch tudo.fim
