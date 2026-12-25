cd /home/user/dungeon-depths/apps/sentenca
for t in mouse toque controle; do timeout 1500 node tools/verify_c6_giz.mjs --so $t --fotos /tmp/claude-0/s/744101831698/scratchpad/c6arte/s78/a > /tmp/claude-0/s/744101831698/scratchpad/c6arte/s78/giz_$t.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c6arte/s78/giz_$t.log; done
