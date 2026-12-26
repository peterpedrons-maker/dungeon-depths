#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/cap7som/t; timeout 400 node jogo.mjs > jogo.log 2>&1; timeout 300 node parede.mjs --so desbota > parede1.log 2>&1; timeout 300 node parede.mjs --so pergunta > parede2.log 2>&1; echo ACABOU >> parede2.log
