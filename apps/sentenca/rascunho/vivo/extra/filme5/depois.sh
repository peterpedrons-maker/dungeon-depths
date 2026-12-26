cd /tmp/claude-0/s/744101831698/scratchpad/filme5
until grep -q FIM vf_002/diario.txt; do sleep 5; done
for h in 4 3 2 1 pro; do for k in 0 5 10 15 20 25; do nice -n 5 node prova_b.mjs $h $k $((k+5)); done; done; echo FIM >> prova_b.txt
