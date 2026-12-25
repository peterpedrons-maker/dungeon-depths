# v419, 1ª parte: o que não depende do acerto da s9 (motor do ENTÃO/NÃO, cap. 5, s2 a s8 e s10 do cap. 6)
S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/joga419a.fim $S/l9_*
r(){ n=$1; shift; timeout 1200 "$@" > $S/l9_$n.log 2>&1; echo "saida $?" >> $S/l9_$n.log; }
curl -s -o /dev/null -m 3 http://127.0.0.1:5341/ && { echo "PORTA OCUPADA" > $S/joga419a.fim; exit 1; }
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
[ "$(curl -s http://127.0.0.1:5341/models/tocha.glb | head -c 4)" = glTF ] || { echo "SERVIDOR RUIM" > $S/joga419a.fim; kill $V; exit 1; }
U="--url http://127.0.0.1:5341/"
( r entao node tools/verify_entao_jogo.mjs $U; r nao node tools/verify_nao_jogo.mjs $U; for s in frionospes ferrugem bocaseca comlicenca parapeito cinzafria quasesemsom cincolinhas; do r c5_$s node tools/verify_c5_jogo.mjs $U --sala $s; done ) &
A=$!
( for s in malcontado fundo letramiuda corrente retrato porumtriz bocafechada; do r c6_$s node tools/verify_c6_jogo.mjs $U --sala $s; done; r giz node tools/verify_c6_giz.mjs $U ) &
B=$!
wait $A $B; kill $V; echo pronto > $S/joga419a.fim
