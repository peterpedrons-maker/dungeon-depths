cd /home/user/dungeon-depths/apps/sentenca; L=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s910; rm -f $L/l14_fim
timeout 900 node tools/verify_c6_maos.mjs --sala 'Vista Cansada' > $L/k_maos9.log 2>&1
timeout 900 node tools/verify_c6_maos.mjs --sala 'Mal Contado' > $L/k_maos10.log 2>&1
for s in vistacansada malcontado fundo; do timeout 1500 node tools/verify_c6_jogo.mjs --sala $s > $L/k_$s.log 2>&1; done
echo fim > $L/l14_fim
