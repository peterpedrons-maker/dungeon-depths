#!/bin/bash
# espera.sh <log>: até 58 s pelo fim
f=/tmp/claude-0/s/744101831698/scratchpad/c7f/$1.log; n=$(wc -l < $f)
for i in $(seq 57); do grep -q "saiu\|^OK\|FALHA" $f && break; sleep 1; done; tail -n +$((n>0?n:1)) $f | cut -c1-600
