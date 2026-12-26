cd /home/user/dungeon-depths/apps/sentenca
while pgrep -f "[v]erify_c7_jogo.mjs --so semquererdedo" >/dev/null; do sleep 3; done
for c in pergunta conf dedo nao semquerer rato desbota lancar; do echo "== $c"; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so $c; done
echo "== volta"; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 2700 node tools/verify_c7_jogo.mjs --so volta --finais conf
echo ACABOU
