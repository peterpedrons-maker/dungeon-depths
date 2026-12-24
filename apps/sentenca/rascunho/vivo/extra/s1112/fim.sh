cd /home/user/dungeon-depths/apps/sentenca
D=/tmp/claude-0/s/744101831698/scratchpad/s1112
timeout 200 node tools/verify_colisao.mjs --cap5 --sala 90 --detalhe --url http://127.0.0.1:5321/ 2>&1 | tail -5 > $D/fim.txt
timeout 580 node tools/verify_c5_jogo.mjs --sala parapeito >> $D/fim.txt 2>&1
timeout 580 node tools/verify_c5_jogo.mjs --sala quemvemla >> $D/fim.txt 2>&1
echo FIM >> $D/fim.txt
