# cria a proxima pasta numerada fq_NNN e diz o nome dela (nada se apaga)
cd /tmp/claude-0/s/744101831698/scratchpad/filme5; n=1; while [ -e $(printf fq_%03d $n) ]; do n=$((n+1)); done; d=$(printf fq_%03d $n); mkdir $d; echo $d > fq_atual; echo $d
