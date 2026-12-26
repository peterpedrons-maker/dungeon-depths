#!/bin/bash
# espera o navegador ficar livre e joga a sala
for k in $(seq 1 400); do ps -eo args | grep -q "^/opt/pw-browsers.*real --" || break; sleep 3; done
cd /tmp/claude-0/s/744101831698/scratchpad/som15c6/t; timeout 900 node jogo15.mjs --url http://127.0.0.1:5321/ --sala vintepassos > jogo15.log 2>&1
echo FIM $? >> jogo15.log
