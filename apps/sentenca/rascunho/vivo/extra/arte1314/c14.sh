cd /tmp/claude-0/s/744101831698/scratchpad/arte1314
W=1280 H=720 RAPIDO=1 ESP=900 timeout 290 node foto.mjs cinzafria t/$1 t:2500 F:chega a:-7.4,-10,4,0.8,-10,1 b:-3,-3,3,1,-12 c:0,-16,0,1,-4 um:1.2,-12.6,1.2,0.6,-15.6 dois:5,-4.2,5,0.8,-7.2 quatro:1.2,-2.7,1.2,0.6,-5.8 sud:-3.6,-4.6,-8,0.9,-2 porta:2.6,-12.6,8,2.2,-14 frase:1.3,-4.4,1.3,1.6,0 teto:-0.5,-13,-1,6,-8 nor:3.4,-14,5.5,0.8,-18 2>&1 | tail -13
python3 junta.py t/$1_A.png t/$1_{chega,a,b,c}.png; python3 junta.py t/$1_B.png t/$1_{um,dois,quatro,sud}.png;  python3 junta.py t/$1_C.png t/$1_{porta,frase,teto,nor}.png
