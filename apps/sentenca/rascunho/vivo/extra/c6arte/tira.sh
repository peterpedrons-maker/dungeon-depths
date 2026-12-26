#!/bin/bash
# tira.sh pre vistas  (PC); TOQUE=1 para o celular
cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
[ -n "$TOQUE" ] && export VW=844 VH=390 || export VW=${VW:-960} VH=${VH:-540}
timeout 900 node f11x.mjs $1 ${SALA:-vintepassos} $2 > $1.log 2>&1; echo fim >> $1.log
