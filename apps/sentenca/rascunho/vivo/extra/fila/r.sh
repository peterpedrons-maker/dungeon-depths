#!/bin/bash
# r.sh <faixa> <cmd...por linha no stdin>: roda um atrás do outro, um log por teste, e o resumo
F=/tmp/claude-0/s/744101831698/scratchpad/fila; while read -r n c; do t=$(date +%s); eval "timeout 1700 $c" > $F/$n.log 2>&1; echo "$n saiu $? em $(( $(date +%s)-t ))s" >> $F/resumo; done
