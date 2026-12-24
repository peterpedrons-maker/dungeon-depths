cd /tmp/claude-0/s/744101831698/scratchpad/arte1112
A=$(python3 g.py arco:8,3.3,1.5,12,0 centro:3.7,1.0,-2,9,-20 oeste:5.6,.9,-12,9.5,-9 escada:6.6,2.95,-1,16.5,2.9 pulp:-.1,1.4,-.1,16.9,.5,5.6 interior:8.8,1.2,0,13,2.5)
W=960 H=540 timeout 118 node foto.mjs parapeito t/$1 $A patamar:7.7,-10.6,-1,1.2,-9,1 lousa:-1,-4.6,-1,1.5,0 2>&1 | tail -12; python3 junta.py t/$1.png t/$1_{arco,centro,oeste,escada,pulp,interior,patamar,lousa}.png
