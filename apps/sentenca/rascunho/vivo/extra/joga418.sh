S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; rm -f $S/joga418.fim $S/l8_{corrente,letramiuda,fundo,maos,giz,colisao,f_s8}.log
r(){ n=$1; shift; timeout 1200 "$@" > $S/l8_$n.log 2>&1; echo "saida $?" >> $S/l8_$n.log; }
curl -s -o /dev/null -m 3 http://127.0.0.1:5341/ && { echo "PORTA OCUPADA por outro servidor" > $S/joga418.fim; exit 1; }
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 &
V=$!; for i in $(seq 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:5341/ && break; sleep 1; done
[ "$(curl -s http://127.0.0.1:5341/models/tocha.glb | head -c 4)" = glTF ] || { echo "SERVIDOR RUIM" > $S/joga418.fim; kill $V; exit 1; }
U="--url http://127.0.0.1:5341/"
( r letramiuda node tools/verify_c6_jogo.mjs $U --sala letramiuda; r fundo node tools/verify_c6_jogo.mjs $U --sala fundo; r giz node tools/verify_c6_giz.mjs $U ) &
A=$!
( r corrente node tools/verify_c6_jogo.mjs $U --sala corrente; r maos node tools/verify_c6_maos.mjs $U; r colisao node tools/_col.mjs --cap6 $U ) &
B=$!
wait $A $B; kill $V
cd $S; r f_s8 node fumaca.mjs s8_418 "cap6=1&ir=lanofundo&titulo=0&intro=0"; echo pronto > $S/joga418.fim
