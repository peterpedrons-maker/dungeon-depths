cd /home/user/dungeon-depths/apps/sentenca
for c in "$@"; do /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 700 node tools/verify_c7_jogo.mjs --so $c --fotos /tmp/claude-0/s/744101831698/scratchpad/c7f > /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log; done
