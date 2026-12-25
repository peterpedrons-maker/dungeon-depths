cd /home/user/dungeon-depths/apps/sentenca
for a in "--sala 101 --detalhe --resolvidas" "--sala 102 --detalhe"; do echo "== $a"; timeout 500 node tools/verify_colisao.mjs --cap6 $a --url http://127.0.0.1:5321/; done
echo FIM
