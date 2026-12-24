cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; export BASE=$2; rm -f t/$1v_*.png
APAGA=1 RAPIDO=1 W=1280 H=720 ESP=2500 timeout 240 node foto.mjs ferrugem t/$1v t:3500 a:10.95,-1.0,17.5,-6,12 b:11.2,0.4,18,-7,12 2>&1 | tail -2 | cut -c1-200
