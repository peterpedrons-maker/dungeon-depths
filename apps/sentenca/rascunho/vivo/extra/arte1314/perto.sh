# uso: perto.sh prefixo  (as calhas de perto, de dentro do abismo, pela s13)
cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; rm -f t/$1_*.png
RAPIDO=1 W=1280 H=720 ESP=900 timeout 118 node foto.mjs oabismo t/$1 t:3500 "js:window.__c5abismo.acende(false)" t:800 L:p1:-2,-10,-12,9.5,-10.5,9 L:p2:-6,-17,-12,8.6,-17,8 L:p3:-4,-9,-6,14,0,12 "js:window.__c5abismo.acende(true)" t:1800 L:p4:-2,-10,-12,9.5,-10.5,9 2>&1 | cut -c1-300 | tail -7; python3 junta.py t/$1.png t/$1_{p1,p2,p3,p4}.png
