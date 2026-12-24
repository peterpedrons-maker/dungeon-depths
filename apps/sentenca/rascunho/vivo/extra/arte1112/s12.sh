cd /tmp/claude-0/s/744101831698/scratchpad/arte1112
W=960 H=540 timeout 115 node foto.mjs parapeito t/$1 sala:1.5,-3.0,.4,1.8,-12 oeste:4,-6,-6,1.4,-6 leste:-3,-6,7,1.4,-6 sul:1,-9.5,1.5,1.4,0 $(python3 g.py manta:5.4,2.0,6.9,11.6,.6 gal:9.5,2.6,4,12,1.5) 2>&1 | tail -7; python3 junta.py t/$1.png t/$1_{sala,oeste,leste,sul,manta,gal}.png
