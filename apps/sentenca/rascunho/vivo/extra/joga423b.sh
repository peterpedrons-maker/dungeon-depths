S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca
( timeout 900 node tools/verify_c6_jogo.mjs --url http://127.0.0.1:5341/ --sala passocurto > $S/o2_j_passocurto.log 2>&1; echo "saida $?" >> $S/o2_j_passocurto.log ) &
( : > $S/o2_resto.log; for f in $(ls tools/verify_*.mjs | sed -n '/verify_c6_retrato/,$p' | tail -n +2); do b=$(basename $f); grep -q "'$b'" <(sed -n '/const SERVIDOR/p' tools/verificar.mjs) && continue; case $b in verify_c6_jogo*|verify_c6_escadas*|verify_c6_maos*) continue;; esac; if timeout 400 node $f > $S/o2_um.log 2>&1; then echo "ok $b" >> $S/o2_resto.log; else echo "FALHA $b" >> $S/o2_resto.log; tail -5 $S/o2_um.log >> $S/o2_resto.log; fi; done; echo fim >> $S/o2_resto.log ) &
wait
