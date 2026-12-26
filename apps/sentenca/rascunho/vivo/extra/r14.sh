S=/tmp/claude-0/s/744101831698/scratchpad; while pgrep -f repete422.sh >/dev/null; do sleep 3; done; cd $S/pub/apps/sentenca
node node_modules/vite/bin/vite.js --config vite.nohmr.config.ts --port 5341 --strictPort --host 127.0.0.1 > $S/v5341.log 2>&1 & V=$!; sleep 4
timeout 1500 node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5341/ --sala passocurto > $S/o4_j_passocurto.log 2>&1; echo "saida $?" >> $S/o4_j_passocurto.log; kill $V; tail -n 3 $S/o4_j_passocurto.log; grep "✗" $S/o4_j_passocurto.log; cat $S/o3_*.log | grep "✗\|saida"; exit 0
