#!/bin/bash
# igual ao vez.sh (os mesmos três lugares), mas olha mais vezes: não fura a fila de quem já corre
while :; do for i in 1 2 3; do exec 9>/tmp/claude-0/s/744101831698/scratchpad/.vez$i; if flock -n 9; then "$@"; exit $?; fi; done; sleep 0.1; done
