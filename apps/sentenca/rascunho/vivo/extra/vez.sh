#!/bin/bash
# vez.sh <comando...> : espera por um de 3 lugares e só então corre o comando (cada um abre UM navegador). O tempo de espera não conta no `timeout` se ele vier depois: vez.sh timeout 300 node x.mjs
while :; do for i in 1 2 3; do exec 9>/tmp/claude-0/s/744101831698/scratchpad/.vez$i; if flock -n 9; then "$@" ; exit $?; fi; done; sleep 1; done
