cd /home/user/dungeon-depths/apps/sentenca
until grep -q ACABOU /tmp/claude-0/s/744101831698/scratchpad/f7b.log; do sleep 5; done
echo "== pergunta"; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so pergunta
echo "== semquererdedo"; /tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so semquererdedo --fotos /tmp/claude-0/s/744101831698/scratchpad
echo ACABOU
