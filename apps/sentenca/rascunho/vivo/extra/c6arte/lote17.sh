cd /tmp/claude-0/s/744101831698/scratchpad/velha; node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5399 --strictPort --host 127.0.0.1 > ../velha.log 2>&1 &
VP=$!; cd ../c6arte; rm -f frases/fim frases/log; sleep 6
f() { timeout 400 node f910.mjs "$@" >> frases/log 2>&1 || timeout 400 node f910.mjs "$@" >> frases/log 2>&1; }
for q in "a 5399" "d 5321"; do set -- $q; export PORTA=$2
 export VW=1920 VH=1080; unset TOQUE; f frases/$1 porumtriz d4b,d4,d1,d2,C1; f frases/$1 bocafechada e4b,e4; f frases/$1 letramiuda D3,D3b,D4
 export VW=844 VH=390 TOQUE=1; f frases/$1cel porumtriz d4b,d4,d1,d2; f frases/$1cel bocafechada e4b,e4; f frases/$1cel letramiuda D3,D3b
done; kill $VP; echo fim > frases/fim
