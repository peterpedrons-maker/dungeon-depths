#!/bin/bash
# lote.sh <pre> <sala> <vistas> : na fila, com uma repetição; escreve <pre>.fim
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte; rm -f $1.fim
V=/tmp/claude-0/s/744101831698/scratchpad/vez.sh
$V timeout 400 node f7.mjs $1 $2 $3 > $1.log 2>&1 || $V timeout 400 node f7.mjs $1 $2 $3 >> $1.log 2>&1
echo fim > $1.fim
