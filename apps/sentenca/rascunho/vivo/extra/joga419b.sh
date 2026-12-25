S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/joga419b.fim $S/m9_*
r(){ n=$1; shift; timeout 1200 "$@" > $S/m9_$n.log 2>&1; echo "saida $?" >> $S/m9_$n.log; }
curl -s -o /dev/null -m 3 http://127.0.0.1:5341/ && { echo "PORTA OCUPADA"; exit 1; }
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
[ "$(curl -s http://127.0.0.1:5341/models/tocha.glb | head -c 4)" = glTF ] || { echo "SERVIDOR RUIM"; kill $V; exit 1; }
U="--url http://127.0.0.1:5341/"
( r verificar npm run verificar; r build npx vite build --outDir $S/pubdist --emptyOutDir; r colisao node tools/_col.mjs --cap6 $U; cd $S; r f_normal node fumaca.mjs normal419 "titulo=0&intro=0"; r f_cap5 node fumaca.mjs cap5_419 "cap5=1&titulo=0&intro=0" ) &
A=$!
( for s in vistacansada malcontado letramiuda; do r $s node tools/verify_c6_jogo.mjs $U --sala $s; done; r maos node tools/verify_c6_maos.mjs $U ) &
B=$!
wait $A $B; kill $V; cd $S; r f_s9 node fumaca.mjs s9_419 "cap6=1&ir=vistacansada&titulo=0&intro=0"; r f_s10 node fumaca.mjs s10_419 "cap6=1&ir=malcontado&titulo=0&intro=0"
echo pronto; tail -qn 1 $S/m9_*.log | sort | uniq -c; grep -l "saida [1-9]" $S/m9_*; grep -h "✗" $S/m9_*.log
