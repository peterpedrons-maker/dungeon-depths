cd /home/user/dungeon-depths/apps/sentenca
r(){ n=$1; shift; "$@" > /tmp/claude-0/s/744101831698/scratchpad/c6s910/q_$n.txt 2>&1; echo "$n -> $?  $(date +%T)" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila.txt; }
until grep -q FIM /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila.txt; do sleep 3; done
r col104b node tools/verify_colisao.mjs --cap6 --sala 104 --resolvidas --detalhe --url http://127.0.0.1:5321/
r s10b node tools/verify_c6_jogo.mjs --sala malcontado
r semchave node /tmp/claude-0/s/744101831698/scratchpad/c6s910/semchave.mjs
r s9b node tools/verify_c6_jogo.mjs --sala vistacansada
echo FIM2 >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila.txt
