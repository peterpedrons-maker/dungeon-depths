cd /home/user/dungeon-depths/apps/sentenca
O=/tmp/claude-0/s/744101831698/scratchpad/c6fio
timeout 1500 node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5321/ --sala vistacansada > $O/jogo.txt 2>&1; echo "fim $?" >> $O/jogo.txt
timeout 900 node tools/verify_colisao.mjs --cap6 --sala 103 --url http://127.0.0.1:5321/ > $O/col.txt 2>&1; echo "fim $?" >> $O/col.txt
