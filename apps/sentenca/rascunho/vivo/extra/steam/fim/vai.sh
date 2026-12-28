#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/steam
for i in $(seq 1 200); do grep -q "pronta\|Error" $S/mur/b5504.log && break; sleep 1; done
curl -s -m 100 --data-binary @$S/fim/a.js http://127.0.0.1:5504/; python3 $S/fim/folha.py v ida0 ida1 volta0 volta1 volta2 volta3 volta4 volta5 volta6; echo feito
