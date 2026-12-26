#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte
timeout 800 node cena7.mjs descida > cena_descida.log 2>&1
cd /home/user/dungeon-depths/apps/sentenca; timeout 1300 node tools/verify_c7_anda.mjs --url http://127.0.0.1:5347/ > /tmp/claude-0/s/744101831698/scratchpad/c7arte/anda.log 2>&1
echo fim > /tmp/claude-0/s/744101831698/scratchpad/c7arte/r7.fim
