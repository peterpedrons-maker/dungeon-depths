#!/bin/bash
# as paredes do Tribunal de novo (a laje nova, §325), uma de cada vez, depois dos dois planos do fim
S=/tmp/claude-0/s/744101831698/scratchpad/steam; cd /home/user/dungeon-depths/apps/sentenca
for p in fim_luz parede_abre parede_palpite1 parede_palpite2 parede_a parede_b; do TRAILER_OUT=$S/v3/ FPS=30 TW=1280 TH=720 timeout 400 node tools/trailer/steam/grava.mjs $p > $S/v3/$p.log 2>&1; echo "$p $?"; done
