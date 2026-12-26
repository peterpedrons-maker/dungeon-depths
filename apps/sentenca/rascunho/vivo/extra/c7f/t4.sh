cd /home/user/dungeon-depths/apps/sentenca
timeout 1100 node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --cap7 --sala 112 > /tmp/claude-0/s/744101831698/scratchpad/c7f/col.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/col.log
timeout 1200 node tools/verify_c7_jogo.mjs --so denovo > /tmp/claude-0/s/744101831698/scratchpad/c7f/denovo.log 2>&1; echo "saida $?" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/denovo.log
