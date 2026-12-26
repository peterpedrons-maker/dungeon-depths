cd /home/user/dungeon-depths/apps/sentenca
for c in dedo denovo pergunta; do timeout 1200 node tools/verify_c7_jogo.mjs --so $c --fotos /tmp/claude-0/s/744101831698/scratchpad/c7f > /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log; done
timeout 900 node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --cap7 --sala 111 > /tmp/claude-0/s/744101831698/scratchpad/c7f/col.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/col.log
