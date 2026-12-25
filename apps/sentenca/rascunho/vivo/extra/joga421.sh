S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/o1_*
r(){ n=$1; shift; timeout 1200 "$@" > $S/o1_$n.log 2>&1; echo "saida $?" >> $S/o1_$n.log; }
curl -s -o /dev/null -m 3 http://127.0.0.1:5341/ && { echo "PORTA OCUPADA"; exit 1; }
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
[ "$(curl -s http://127.0.0.1:5341/models/tocha.glb | head -c 4)" = glTF ] || { echo "SERVIDOR RUIM"; kill $V; exit 1; }
U="--url http://127.0.0.1:5341/"
( r verificar npm run verificar; r build npx vite build --outDir $S/pubdist --emptyOutDir; cd $S; for q in "s11 cap6=1&ir=pescoco" "s12 cap6=1&ir=papeldeseda" "cap5 cap5=1" "normal x=1"; do set -- $q; r f_$1 node fumaca.mjs $1_421 "$2&titulo=0&intro=0"; done ) & A=$!
( r pescoco node tools/verify_c6_jogo.mjs $U --sala pescoco; r seda node tools/verify_c6_jogo.mjs $U --sala papeldeseda; r maos node tools/verify_c6_maos.mjs $U; for s in vistacansada malcontado porumtriz; do r j_$s node tools/verify_c6_jogo.mjs $U --sala $s; done ) & B=$!
( for p in lances lajes1 lajes2 frente solucao buracos boca; do r esc_$p node tools/verify_c6_escadas.mjs $U --so $p; done; r col node tools/_col.mjs --cap6 $U; r colboca node tools/verify_colisao.mjs --cap6 $U --marco boca6 --sala 91; r nao node tools/verify_nao_jogo.mjs $U; r entao node tools/verify_entao_jogo.mjs $U; for s in ferrugem cincolinhas; do r c5_$s node tools/verify_c5_jogo.mjs $U --sala $s; done ) & C=$!
wait $A $B $C; kill $V
echo pronto; tail -qn 1 $S/o1_*.log | sort | uniq -c; grep -l "saida [1-9]" $S/o1_*; grep -h "✗" $S/o1_*.log; exit 0
