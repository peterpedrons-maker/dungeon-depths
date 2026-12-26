#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f s.fim s1.json s2.json
timeout 900 node foto.mjs s1 conf/juiz:2 conf/dado:3.5 conf/pousa:5.6 conf/giz:3.8 conf/sombras:3 conf/sombras:6 --w=844 --h=390 --touch=1 > s1.log 2>&1; python3 folha.py s1 3
timeout 900 node foto.mjs s2 conf/juiz:2 conf/dado:3.5 conf/pousa:5.6 conf/giz:3.8 conf/sombras:2.5 conf/sombras:6 > s2.log 2>&1; python3 folha.py s2 3
touch s.fim
