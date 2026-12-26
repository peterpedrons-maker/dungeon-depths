cd /home/user/dungeon-depths/apps/sentenca
for c in semquererdedo pergunta conf dedo nao semquerer rato desbota lancar; do echo "== $c"; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so $c --fotos /tmp/claude-0/s/744101831698/scratchpad; done
echo "== volta"; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 2700 node tools/verify_c7_jogo.mjs --so volta --finais conf
echo ACABOU
