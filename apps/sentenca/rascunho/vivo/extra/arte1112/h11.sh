cd /tmp/claude-0/s/744101831698/scratchpad/arte1112
W=960 H=540 timeout 175 node foto.mjs quemvemla t/$1 entrada:-8,-2,0,0.6,-10,2 porta:-3,-11,-9,1.6,-17.5 mesa:-3.4,-10.5,6,1.1,-5 lareira:3.2,-5.4,8.6,1.4,-2.6 leste:3,-10,8.6,1.4,-12 norte:-1,-14.5,1.5,1.5,-22 sul:2,-8.5,-1,1.4,0 oeste:-3,-11,-9,2,-7 2>&1 | grep -v "^    at" | cut -c1-600 | tail -12
python3 junta.py t/$1.png t/$1_{entrada,porta,mesa,lareira,leste,norte,sul,oeste}.png
