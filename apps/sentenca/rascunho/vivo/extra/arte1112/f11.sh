cd /tmp/claude-0/s/744101831698/scratchpad/arte1112
W=960 H=540 timeout 118 node foto.mjs quemvemla t/$1 entrada:-8,-2,0,0.6,-10,2 meio:0,-9.5,1,1,-20 dela:3,-15,8,1,-21 leste:-3,-9,8,1,-9 volta:3,-12,-6,1.5,-2 achado:-6,-1.6,-2.9,1.2,-1.6 porta:-1,-14,-9,2.2,-18 mesa:1.5,-6.3,5.5,0.8,-2 2>&1 | tail -12
python3 junta.py t/$1.png t/$1_{entrada,meio,dela,leste,volta,achado,porta,mesa}.png
