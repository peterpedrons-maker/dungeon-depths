S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/o2_*
r(){ n=$1; shift; timeout 1200 "$@" > $S/o2_$n.log 2>&1; echo "saida $?" >> $S/o2_$n.log; }
curl -s -o /dev/null -m 3 http://127.0.0.1:5341/ && { echo "PORTA OCUPADA"; exit 1; }
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
U="--url http://127.0.0.1:5341/"
( r verificar npm run verificar; r build npx vite build --outDir $S/pubdist --emptyOutDir; cd $S; for q in "s13 cap6=1&ir=nemninguem" "s14 cap6=1&ir=passocurto" "s15 cap6=1&ir=vintepassos" "cap5 cap5=1" "normal x=1"; do set -- $q; r f_$1 node fumaca.mjs $1_422 "$2&titulo=0&intro=0"; done; cd $S/pub/apps/sentenca; r col node tools/_col.mjs --cap6 $U; r nao node tools/verify_nao_jogo.mjs $U; r entao node tools/verify_entao_jogo.mjs $U; r c5_cincolinhas node tools/verify_c5_jogo.mjs $U --sala cincolinhas ) & A=$!
( r limiar node tools/verify_c6_limiar.mjs; for s in nemninguem passocurto vintepassos fundo papelempe papeldeseda; do r j_$s node tools/verify_c6_jogo.mjs $U --sala $s; done; r maos node tools/verify_c6_maos.mjs $U ) & B=$!
wait $A $B; kill $V
echo pronto; tail -qn 1 $S/o2_*.log | sort | uniq -c; grep -l "saida [1-9]" $S/o2_*; grep -h "✗" $S/o2_*.log; exit 0
