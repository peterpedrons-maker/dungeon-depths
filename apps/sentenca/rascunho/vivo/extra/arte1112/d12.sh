cd /tmp/claude-0/s/744101831698/scratchpad/arte1112
A=$(python3 g.py arco:8,3.3,1.5,12,0 oeste:5.7,.87,-12,9.8,-8 frente:4.6,2.0,1.5,11.5,-14 manta:4.2,1.6,5.6,11.5,.3)
W=960 H=540 timeout 175 node foto.mjs parapeito t/$1 $A norte:1.5,-3.2,.6,1.8,-12 portal:-3.6,-7.5,-5.6,1.7,-12 calha:3.2,-9.2,2.6,1.4,-12 entra:7.7,-10.0,-4,1.7,-7.5,1  2>&1 | cut -c1-300 | tail -12; python3 junta.py t/$1.png t/$1_{arco,oeste,frente,manta,norte,portal,calha,entra}.png
