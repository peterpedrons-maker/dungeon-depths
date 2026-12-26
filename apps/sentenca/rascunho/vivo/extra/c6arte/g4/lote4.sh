cd /home/user/dungeon-depths/apps/sentenca
for q in igual meio salvo tabua; do
/tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 900 node tools/verify_c6_gema4_jogo.mjs --url http://127.0.0.1:5321/ --so $q > /tmp/claude-0/s/744101831698/scratchpad/c6arte/g4/so_$q.log 2>&1
done
/tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 900 node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --volta6 --sala 35 > /tmp/claude-0/s/744101831698/scratchpad/c6arte/g4/col.log 2>&1
