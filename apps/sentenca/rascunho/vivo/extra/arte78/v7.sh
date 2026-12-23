cd /tmp/claude-0/s/744101831698/scratchpad/arte78
P=$1; shift
node foto.mjs bocaseca $P $@ ent:-2,-17.2,1.5,1.6,0,2 fila:-2.2,-8.6,7.6,2,-7.6 boca:0,-8,1.1,2.6,0 perto:4.6,-6.4,7.6,1.9,-6.4 volta:2,-1.6,-3,1.6,-16 ach:-4.6,-17,-5.6,2.6,-8,2 bacia:-3.4,-4.6,1.2,0,-1
python3 folha.py f_$P.png 2 800 ${P}_ent.png ${P}_fila.png ${P}_boca.png ${P}_perto.png ${P}_volta.png ${P}_ach.png ${P}_bacia.png
