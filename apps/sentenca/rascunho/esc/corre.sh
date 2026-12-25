cd /home/user/dungeon-depths/apps/sentenca
livre(){ for k in $(seq 60); do pgrep -f "remote-debugging-pipe" >/dev/null || return; sleep 1; done; }
livre; timeout 600 node tools/verify_c6_jogo.mjs --sala pescoco > rascunho/esc/jogo.txt 2>&1
livre; timeout 300 node tools/verify_c6_maos.mjs --sala 'Pescoço Duro' > rascunho/esc/maos.txt 2>&1
livre; timeout 200 node tools/verify_colisao.mjs --cap6 --detalhe --url http://127.0.0.1:5321/ --sala 105 --resolvidas > rascunho/esc/col.txt 2>&1
echo fim > rascunho/esc/fim
