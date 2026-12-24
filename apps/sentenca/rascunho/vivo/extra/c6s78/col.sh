cd /home/user/dungeon-depths/apps/sentenca
while pgrep -f "sala fundo" >/dev/null; do sleep 2; done
for a in "--sala 101 --detalhe" "--sala 102 --detalhe" "--sala 101 --resolvidas"; do echo "== $a"; timeout 500 node tools/verify_colisao.mjs --cap6 $a --url http://127.0.0.1:5321/; done
echo "== maos"; timeout 1200 node tools/verify_c6_maos.mjs
echo FIM
