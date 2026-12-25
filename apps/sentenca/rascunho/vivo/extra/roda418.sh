S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/roda418.fim $S/l8_*
r(){ n=$1; shift; timeout 900 "$@" > $S/l8_$n.log 2>&1; echo "saida $?" >> $S/l8_$n.log; }
( r verificar npm run verificar; r build npx vite build --outDir $S/pubdist --emptyOutDir; echo ok > $S/l8_A.fim ) &
A=$!
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 30); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
U="--url http://127.0.0.1:5341/"
for s in corrente letramiuda fundo; do r $s node tools/verify_c6_jogo.mjs $U --sala $s; done
r maos node tools/verify_c6_maos.mjs $U
r giz node tools/verify_c6_giz.mjs $U
r colisao node tools/_col.mjs --cap6 $U
kill $V; wait $A
cd $S; r f_normal node fumaca.mjs normal418 "titulo=0&intro=0"; r f_cap5 node fumaca.mjs cap5_418 "cap5=1&titulo=0&intro=0"; r f_s7 node fumaca.mjs s7_418 "cap6=1&ir=letramiuda&titulo=0&intro=0"
cd $S; r f_s8 node fumaca.mjs s8_418 "cap6=1&ir=lanofundo&titulo=0&intro=0"; echo pronto > $S/roda418.fim
