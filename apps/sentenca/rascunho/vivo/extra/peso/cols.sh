#!/bin/bash
cd /home/user/dungeon-depths/apps/sentenca; V=/tmp/claude-0/s/744101831698/scratchpad/vez.sh; U=http://127.0.0.1:5391/
$V timeout 560 node tools/verify_colisao.mjs --volta6 --resolvidas --sala 35 --url $U
$V timeout 560 node tools/verify_colisao.mjs --cap3 --eco --resolvidas --sala 11 --url $U
for s in 79 83 91; do $V timeout 560 node tools/verify_colisao.mjs --cap6 --resolvidas --sala $s --url $U; done
echo COLFIM
