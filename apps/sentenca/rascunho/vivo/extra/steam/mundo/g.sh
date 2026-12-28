#!/bin/bash
# g.sh <planos…> [prova=N]
cd /home/user/dungeon-depths/apps/sentenca
TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/mundo/ node tools/trailer/steam/grava_mundo.mjs "$@" >> /tmp/claude-0/s/744101831698/scratchpad/steam/mundo/g.log 2>&1
echo FIM >> /tmp/claude-0/s/744101831698/scratchpad/steam/mundo/g.log
