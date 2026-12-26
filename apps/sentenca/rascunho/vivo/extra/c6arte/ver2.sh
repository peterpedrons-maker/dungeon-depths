S=/tmp/claude-0/s/744101831698/scratchpad/c6arte
sleep 112
for f in $S/g4/so_{salvo,tabua}.log $S/g4/ent.log $S/s15/ler/jogo2.log $S/g4/alto.log; do echo "== $(basename $f)"; tail -n 4 $f 2>/dev/null| cut -c1-200; done
