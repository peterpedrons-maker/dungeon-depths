cd /home/user/dungeon-depths/apps/sentenca
r(){ n=$1; shift; "$@" > /tmp/claude-0/s/744101831698/scratchpad/c6s910/q_$n.txt 2>&1; echo "$n -> $?  $(date +%T)" >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila.txt; }
r s9 node tools/verify_c6_jogo.mjs --sala vistacansada
r col103 node tools/verify_colisao.mjs --cap6 --sala 103 --resolvidas --detalhe --url http://127.0.0.1:5321/
r col104 node tools/verify_colisao.mjs --cap6 --sala 104 --resolvidas --detalhe --url http://127.0.0.1:5321/
r entao node tools/verify_entao_jogo.mjs --url http://127.0.0.1:5321/
r nao node tools/verify_nao_jogo.mjs --url http://127.0.0.1:5321/
r s10 node tools/verify_c6_jogo.mjs --sala malcontado
r c5 node tools/verify_c5_jogo.mjs --sala ferrugem --url http://127.0.0.1:5321/
r maos node tools/verify_c6_maos.mjs --url http://127.0.0.1:5321/
echo FIM >> /tmp/claude-0/s/744101831698/scratchpad/c6s910/fila.txt
