cd /home/user/dungeon-depths/apps/sentenca
timeout 1200 node tools/verify_c6_jogo.mjs --sala altar --fotos /tmp/claude-0/s/744101831698/scratchpad/c6s12/f > /tmp/claude-0/s/744101831698/scratchpad/c6s12/altar.txt 2>&1
timeout 900 node tools/verify_c6_jogo.mjs --sala salvo > /tmp/claude-0/s/744101831698/scratchpad/c6s12/salvo.txt 2>&1
timeout 900 node tools/verify_colisao.mjs --cap6 --sala 97 --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/c6s12/col97.txt 2>&1
timeout 900 node tools/verify_colisao.mjs --cap6 --sala 98 --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/c6s12/col98.txt 2>&1
echo fim > /tmp/claude-0/s/744101831698/scratchpad/c6s12/fila.txt
