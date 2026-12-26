#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad
[[ $1 == *j* ]] && ./vez.sh timeout 900 node cap7som/t/hora.mjs juiz > cap7som/t/hora2.log 2>&1
[[ $1 == *m* ]] && ./vez.sh timeout 700 node cap7som/t/parede2.mjs --so pergunta > cap7som/t/hora3.log 2>&1
[[ $1 == *d* ]] && ./vez.sh timeout 900 node cap7som/t/hora.mjs descida > cap7som/t/hora1.log 2>&1
