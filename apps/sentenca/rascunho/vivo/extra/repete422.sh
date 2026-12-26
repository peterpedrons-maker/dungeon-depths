# espera a 1ª rodada acabar e repete, uma de cada vez, o que falhou com o computador cheio
S=/tmp/claude-0/s/744101831698/scratchpad; while pgrep -f joga422.sh >/dev/null; do sleep 3; done
cd $S/pub/apps/sentenca; r(){ n=$1; shift; timeout 1200 "$@" > $S/o3_$n.log 2>&1; echo "saida $?" >> $S/o3_$n.log; }
rm -f $S/o3_*; node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 & V=$!; sleep 4
U="--url http://127.0.0.1:5341/"
for s in nemninguem passocurto vintepassos; do r j_$s node tools/verify_c6_jogo.mjs $U --sala $s; done
r col node tools/_col.mjs --cap6 $U
cd $S; r f_s13 node fumaca.mjs s13_422 "cap6=1&ir=nemninguem&titulo=0&intro=0"; r f_s15 node fumaca.mjs s15_422 "cap6=1&ir=vintepassos&titulo=0&intro=0"
kill $V; echo pronto; tail -qn 1 $S/o3_*.log | sort | uniq -c; grep -h "✗" $S/o3_*.log; exit 0
