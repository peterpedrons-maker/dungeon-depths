#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f lote3.fim
for f in denovo lancar conf; do timeout 900 node corre.mjs c3_$f $f > c3_$f.log 2>&1; done
touch lote3.fim
