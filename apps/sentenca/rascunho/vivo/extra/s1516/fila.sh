cd /home/user/dungeon-depths/apps/sentenca
while pgrep -x node -a | grep -q gema4_jogo; do sleep 2; done
node tools/verify_c5_gema4_jogo.mjs --so antiga > /tmp/claude-0/s/744101831698/scratchpad/s1516/g4a.log 2>&1
node tools/verify_c5_gema4_jogo.mjs --so sem --fotos /tmp/claude-0/s/744101831698/scratchpad/s1516/f > /tmp/claude-0/s/744101831698/scratchpad/s1516/g4s.log 2>&1
node tools/verify_c5_salvo.mjs --so s16 > /tmp/claude-0/s/744101831698/scratchpad/s1516/salvo2.log 2>&1
node tools/verify_c5_salvo.mjs --so corredor >> /tmp/claude-0/s/744101831698/scratchpad/s1516/salvo2.log 2>&1
node tools/verify_c5_salvo.mjs --so embaixo >> /tmp/claude-0/s/744101831698/scratchpad/s1516/salvo2.log 2>&1
node tools/verify_c5_salvo.mjs --so quase >> /tmp/claude-0/s/744101831698/scratchpad/s1516/salvo2.log 2>&1
node tools/bake_mapa.mjs --url http://127.0.0.1:5321/ --cap5 > /tmp/claude-0/s/744101831698/scratchpad/s1516/bake5.log 2>&1
node tools/bake_mapa.mjs --url http://127.0.0.1:5321/ --confere > /tmp/claude-0/s/744101831698/scratchpad/s1516/bake.log 2>&1
