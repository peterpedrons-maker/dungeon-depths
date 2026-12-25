cd /home/user/dungeon-depths/apps/sentenca; L=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s910
timeout 1500 node tools/verify_c6_jogo.mjs --sala malcontado > $L/j_malcontado.log 2>&1
timeout 1500 node tools/verify_c6_jogo.mjs --sala vistacansada > $L/j_vistacansada.log 2>&1
echo fim > $L/j_fim.log
