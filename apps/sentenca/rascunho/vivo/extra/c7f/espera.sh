#!/bin/bash
# espera.sh <log>: até 57 s pelo fim; mostra as últimas linhas
f=/tmp/claude-0/s/744101831698/scratchpad/c7f/$1.log
for i in $(seq 57); do grep -qs "saiu" $f && break; sleep 1; done; tail -n ${2:-2} $f 2>/dev/null | cut -c1-700 || echo "(à espera de vez)"
