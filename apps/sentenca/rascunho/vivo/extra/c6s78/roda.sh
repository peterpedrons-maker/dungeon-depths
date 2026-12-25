#!/bin/bash
# roda.sh saida script.js [busca]
cd /tmp/claude-0/s/744101831698/scratchpad/c6s78
timeout 1500 node le.mjs "${3:-cap6=1&ir=letramiuda}" f/$1 "$(cat $2)" > $1.log 2>&1; echo FIM >> $1.log
