S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/roda417.fim $S/l7_*
r(){ n=$1; shift; timeout 900 "$@" > $S/l7_$n.log 2>&1; echo "saida $?" >> $S/l7_$n.log; }
( r verificar npm run verificar; r build npx vite build --outDir $S/pubdist --emptyOutDir; echo ok > $S/l7_A.fim ) &
A=$!
npx vite --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 30); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
U="--url http://127.0.0.1:5341/"
for s in conto4 corrente letramiuda fundo; do r $s node tools/verify_c6_jogo.mjs $U --sala $s; done
r maos node tools/verify_c6_maos.mjs $U
r colisao node tools/_col.mjs --cap6 $U
kill $V; wait $A
cd $S; r f_normal node fumaca.mjs normal417 "titulo=0&intro=0"; r f_cap5 node fumaca.mjs cap5_417 "cap5=1&titulo=0&intro=0"; r f_s6 node fumaca.mjs s6_417 "cap6=1&ir=corrente&titulo=0&intro=0"
echo pronto > $S/roda417.fim
