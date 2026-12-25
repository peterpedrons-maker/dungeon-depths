cd /tmp/claude-0/s/744101831698/scratchpad/c6s910; node sempre.mjs > sempre.txt 2>&1; echo "foto $?" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila4.txt
cd /home/user/dungeon-depths/apps/sentenca
for n in 102 103; do node tools/verify_colisao.mjs --cap6 --sala $n --detalhe --url http://127.0.0.1:5321/ > /tmp/claude-0/s/744101831698/scratchpad/c6s910/r_col$n.txt 2>&1; echo "col$n $?" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila4.txt; done
