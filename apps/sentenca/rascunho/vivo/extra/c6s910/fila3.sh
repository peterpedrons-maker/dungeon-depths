cd /home/user/dungeon-depths/apps/sentenca
node tools/verify_c6_jogo.mjs --sala vistacansada > /tmp/claude-0/s/744101831698/scratchpad/c6s910/r_s9.txt 2>&1; echo "s9 $?" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila3.txt
node tools/verify_colisao.mjs --cap6 --sala 103 --resolvidas --detalhe --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/c6s910/r_col.txt 2>&1; echo "col $?" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila3.txt
cd /tmp/claude-0/s/744101831698/scratchpad/c6s910; node sempre.mjs > sempre.txt 2>&1; echo "foto $?" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila3.txt
