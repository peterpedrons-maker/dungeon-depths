#!/bin/bash
# grava.sh p|m plano...
cd /home/user/dungeon-depths/apps/sentenca/tools/trailer/steam
A=$1; shift; F=grava_mundo.mjs; [ $A = p ] && F=grava_puzzle.mjs
for n in "$@"; do FPS=30 TW=1280 TH=720 TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/mundo2/ node $F $n; done
