S0=/tmp/claude-0/s/744101831698/scratchpad; cd /home/user/dungeon-depths/apps/sentenca; U=http://127.0.0.1:5321/; export NODE_PATH=$(npm root -g)
while pgrep -f "tools/verificar.mjs" >/dev/null; do sleep 2; done
echo "verificar: $(tail -n1 $S0/v452d.log)"
node tools/mede_pixel.mjs --sai $S0/px1n.json > $S0/m1.log 2>&1 & node tools/mede_pixel.mjs --sala pedrasolta --sai $S0/px2n.json > $S0/m2.log 2>&1 & wait; echo "medidas"
(node tools/verify_conquistas_jogo.mjs --url $U > $S0/vq.log 2>&1; echo "conquistas $?") & (node tools/verify_carga.mjs --url $U > $S0/vc.log 2>&1; echo "carga $?") & wait
node tools/verify_c7_jogo.mjs --url $U > $S0/v7.log 2>&1; echo "c7 $?"; echo FIM
