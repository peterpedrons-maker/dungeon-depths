cd /home/user/dungeon-depths/apps/sentenca
for k in $(seq 90); do pgrep -f "remote-debugging-pipe" >/dev/null || break; sleep 1; done
timeout 400 node tools/verify_c6_maos.mjs --sala 'Pescoço Duro' > rascunho/esc/maos.txt 2>&1; echo fim > rascunho/esc/fim2
