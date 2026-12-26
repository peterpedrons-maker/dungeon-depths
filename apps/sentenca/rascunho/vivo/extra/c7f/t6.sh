cd /home/user/dungeon-depths/apps/sentenca
for c in $*; do timeout 3000 node tools/verify_c7_jogo.mjs --so $c > /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log; done
