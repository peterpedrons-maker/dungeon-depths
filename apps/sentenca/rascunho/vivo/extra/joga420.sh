S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/n0_*
r(){ n=$1; shift; timeout 1200 "$@" > $S/n0_$n.log 2>&1; echo "saida $?" >> $S/n0_$n.log; }
curl -s -o /dev/null -m 3 http://127.0.0.1:5341/ && { echo "PORTA OCUPADA"; exit 1; }
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
[ "$(curl -s http://127.0.0.1:5341/models/tocha.glb | head -c 4)" = glTF ] || { echo "SERVIDOR RUIM"; kill $V; exit 1; }
U="--url http://127.0.0.1:5341/"
( r verificar npm run verificar; r build npx vite build --outDir $S/pubdist --emptyOutDir; cd $S; r f_s2 node fumaca.mjs s2_420 "cap6=1&ir=porumtriz&titulo=0&intro=0"; r f_s7 node fumaca.mjs s7_420 "cap6=1&ir=letramiuda&titulo=0&intro=0" ) & A=$!
( r letramiuda node tools/verify_c6_jogo.mjs $U --sala letramiuda ) & B=$!
( r porumtriz node tools/verify_c6_jogo.mjs $U --sala porumtriz; r bocafechada node tools/verify_c6_jogo.mjs $U --sala bocafechada ) & C=$!
wait $A $B $C; kill $V
echo pronto; tail -qn 1 $S/n0_*.log | sort | uniq -c; grep -l "saida [1-9]" $S/n0_*; grep -h "✗" $S/n0_*.log; exit 0
