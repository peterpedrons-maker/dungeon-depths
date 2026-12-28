#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad/steam; cd /home/user/dungeon-depths/apps/sentenca
while pgrep -f v3/paredes.sh >/dev/null; do sleep 2; done
TRAILER_OUT=$S/v3/ FPS=30 TW=1280 TH=720 timeout 400 node tools/trailer/steam/grava.mjs fim_luz > $S/v3/t2.log 2>&1
