cd /tmp/claude-0/s/744101831698/scratchpad/arte78
P=$1; shift
NOTA=1 node foto.mjs comlicenca $P $@ ent:-6.8,-1.6,1.5,0.6,-4,1 leste:0.2,-6.2,7.5,1.5,-5 ele:1.6,-4.6,5.6,1.2,-1.2 norte:0.6,-2.2,0,2.6,-14 porta:0.5,-7,0.5,1.7,0 laje:4.6,-8.8,7.5,1.6,-8.4 oeste:3,-9,-7.5,1.6,-7 faixa:5.6,-12.6,6.2,0.4,-4
python3 folha.py f_$P.png 2 800 ${P}_ent.png ${P}_leste.png ${P}_ele.png ${P}_norte.png ${P}_porta.png ${P}_laje.png ${P}_oeste.png ${P}_faixa.png
