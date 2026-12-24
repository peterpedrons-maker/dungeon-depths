cd /home/user/dungeon-depths/apps/sentenca
while pgrep -f s1516/fila2.sh >/dev/null; do sleep 2; done
node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --volta5 --sala 20 --resolvidas > /tmp/claude-0/s/744101831698/scratchpad/s1516/col20.log 2>&1
node tools/verify_colisao.mjs --url http://127.0.0.1:5321/ --cap5 --sala 94 --resolvidas > /tmp/claude-0/s/744101831698/scratchpad/s1516/col94.log 2>&1
