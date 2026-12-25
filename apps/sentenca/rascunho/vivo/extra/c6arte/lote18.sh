cd /home/user/dungeon-depths/apps/sentenca; L=/tmp/claude-0/s/744101831698/scratchpad/c6arte/frases; rm -f $L/j_*
for s in porumtriz bocafechada letramiuda; do timeout 1500 node tools/verify_c6_jogo.mjs --sala $s > $L/j_$s.log 2>&1; done; echo fim > $L/j_fim
