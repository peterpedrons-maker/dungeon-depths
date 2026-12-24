cd /tmp/claude-0/s/744101831698/scratchpad/hist4
for h in pro 1 2 3; do for k in 0 5 10 15 20 25; do node prova.mjs $h $k $((k+5)); done; done; echo FIM >> prova.txt
