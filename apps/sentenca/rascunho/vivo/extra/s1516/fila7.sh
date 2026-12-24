cd /home/user/dungeon-depths/apps/sentenca
while pgrep -f s1516/fila6.sh >/dev/null; do sleep 2; done
node tools/verify_c5_gema4_jogo.mjs --so salvo --console > /tmp/claude-0/s/744101831698/scratchpad/s1516/g4v.log 2>&1
node tools/verify_c5_salvo.mjs --so "s16 no meio" > /tmp/claude-0/s/744101831698/scratchpad/s1516/salvo3.log 2>&1
