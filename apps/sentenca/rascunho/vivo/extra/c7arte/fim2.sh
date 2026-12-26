S=/tmp/claude-0/s/744101831698/scratchpad; cd /home/user/dungeon-depths/apps/sentenca
until [ -f $S/c7arte/fila.log ]; do sleep 2; done
$S/vez.sh timeout 500 node tools/verify_colisao.mjs --cap7 --sala 111 --url http://127.0.0.1:5349/ > $S/c7arte/col111.log 2>&1
node tools/verify_i18n.mjs > $S/c7arte/i18n.log 2>&1; echo "i18n $?" >> $S/c7arte/i18n.log
npx vite build --outDir $S/build_t --emptyOutDir > $S/c7arte/build.log 2>&1; echo "build $?" >> $S/c7arte/build.log; rm -rf $S/build_t
echo fim > $S/c7arte/fim2.log
