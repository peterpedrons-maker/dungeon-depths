S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca
npx vite --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 20); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
r(){ n=$1; shift; timeout 700 "$@" > $S/l_$n.log 2>&1; echo "saida $?" >> $S/l_$n.log; }
U="--url http://127.0.0.1:5341/"
for s in porumtriz bocafechada amaisnova; do r $s node tools/verify_c6_jogo.mjs $U --sala $s; done
r maos node tools/verify_c6_maos.mjs $U
cd $S; r normal node fumaca.mjs normal416 "titulo=0&intro=0"
kill $V; echo pronto > $S/roda34.fim
