cd /tmp/claude-0/s/744101831698/scratchpad/pub/apps/sentenca
for x in salvo caminho; do timeout 1300 node tools/verify_c6_gema4_jogo.mjs --url http://127.0.0.1:5341/ --so $x > /tmp/claude-0/s/744101831698/scratchpad/p437c/g4_$x.log 2>&1; echo "g4_$x saida=$?" >> /tmp/claude-0/s/744101831698/scratchpad/p437c/resumo_g4; done
