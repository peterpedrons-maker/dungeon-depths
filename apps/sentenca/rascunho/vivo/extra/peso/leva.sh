#!/bin/bash
# leva os arquivos que eu mudei para a cópia «depois» e junta o pacote sem navegador
cd /tmp/claude-0/s/744101831698/scratchpad/peso; for f in $(cat meus.txt); do mkdir -p depois/$(dirname $f); cp /home/user/dungeon-depths/apps/sentenca/$f depois/$f; done; no/junta.sh $PWD/depois ${1:-depois.mjs}
