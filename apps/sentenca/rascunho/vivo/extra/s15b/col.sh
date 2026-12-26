cd /home/user/dungeon-depths/apps/sentenca
L=/tmp/claude-0/s/744101831698/scratchpad/s15b
U="--url http://127.0.0.1:5321/"
timeout 600 node tools/verify_colisao.mjs $U --cap6 --detalhe --resolvidas --sala $1 > $L/col$1.log 2>&1
timeout 600 node tools/verify_colisao.mjs $U --cap6 --detalhe --marco cap6 --sala $1 > $L/col$1b.log 2>&1
