S=/tmp/claude-0/s/744101831698/scratchpad/c6arte
for k in $(seq 11); do A=$(cat $S/s15/ler/jogo[23].log $S/g4/{so_igual,so_meio,so_salvo,so_tabua,col2,col11,e}.log 2>/dev/null 2>/dev/null | wc -l); [ "$A" != "$1" ] && [ $k -gt 6 ] && break; sleep 10; done
for f in $S/s15/ler/jogo?.log $S/g4/{so_igual,so_meio,so_salvo,so_tabua,col2,col11,e}.log; do echo "== $(basename $f) $(wc -l < $f)"; tail -n 3 $f | cut -c1-200; grep "✗" $f | cut -c1-300; done
