#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/finais; rm -f corridas.fim
timeout 1700 node corre.mjs corr denovo conf nao lancar > corridas.log 2>&1
timeout 500 node corre.mjs corrp lancar:pula > corridasp.log 2>&1
touch corridas.fim
