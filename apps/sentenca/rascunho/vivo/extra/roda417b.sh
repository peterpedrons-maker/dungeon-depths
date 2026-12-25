S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/roda417b.fim $S/l8_*
r(){ n=$1; shift; timeout 900 "$@" > $S/l8_$n.log 2>&1; echo "saida $?" >> $S/l8_$n.log; }
r build npx vite build --outDir $S/pubdist --emptyOutDir & A=$!
r tsc npx tsc --noEmit -p .
r vret node tools/verify_c6_retrato.mjs
wait $A
npx vite --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 30); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
r retrato node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5341/ --sala retrato
kill $V
cd $S; r f_s5 node fumaca.mjs s5_417 "cap6=1&ir=retrato&titulo=0&intro=0"
echo pronto > $S/roda417b.fim
