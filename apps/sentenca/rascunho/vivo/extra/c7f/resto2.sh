#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad
while ! grep -q saiu $S/c7f/rato.log; do sleep 0.3; done
pkill -f c7f/resto.sh; pkill -f c7f/fila.sh; sleep 1; pkill -f 'verify_c7_jogo.mjs --so pergunta'; sleep 2
$S/c7f/fila.sh 'v_d=--so volta --finais denovo' 'v_nd2=--so volta --finais nao,denovo' 'pergunta=--so pergunta' 'conf=--so conf' 'nao=--so nao' 'denovo=--so denovo' 'lancar=--so lancar' 'desbota=--so desbota' 'dedo=--so dedo'
