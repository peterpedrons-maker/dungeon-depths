#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/cap7som/t
nice ../nwa/go.sh node salas.mjs v2 > r_salas.log 2>&1
for i in denovo conf nao lancar; do for q in cena creditos; do nice ../nwa/go.sh node finais.mjs f2 $i $q > r_$i$q.log 2>&1; done; done
CORRE=20 nice ../nwa/go.sh node finais.mjs f2c conf creditos > r_corre.log 2>&1
echo FEITO > r_fim.log
