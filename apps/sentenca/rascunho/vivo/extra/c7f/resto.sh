#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad
timeout 600 $S/vez.sh node $S/c7f/verify_mao.mjs > $S/c7f/mao.log 2>&1
$S/c7f/fila.sh 'v_lc=--so volta --finais lancar,conf' 'rato=--so rato' 'pergunta=--so pergunta' 'conf=--so conf' 'nao=--so nao' 'denovo=--so denovo' 'lancar=--so lancar' 'desbota=--so desbota' 'dedo=--so dedo'
