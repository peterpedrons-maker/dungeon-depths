#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f ult.fim j1.json
timeout 1300 node foto.mjs j1 conf/braseiro:5 conf/braseiro:15 nao/caderno:1.9 nao/caderno:9.5 lancar/portas:3 lancar/cubo:5.3 lancar/cubo:5.6 lancar/ponto:3.7 lancar/rola:12.4 lancar/folha:5 > j1.log 2>&1; python3 folha.py j1 4
timeout 900 node foto.mjs tel2 conf/sombras:6 conf/braseiro:15 lancar/folha:5 lancar/caderno:4.9 --w=844 --h=390 --touch=1 > tel2.log 2>&1; python3 folha.py tel2 2
touch ult.fim
./corridas.sh
