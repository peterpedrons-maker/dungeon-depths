cd /tmp/claude-0/s/744101831698/scratchpad/filme5; rm -rf fq; mkdir fq; cp novo.mjs t.mjs
for p in "4 156" "9 132" "14 180"; do set -- $p; ts=$(python3 -c "print(','.join(f'{i/24+1e-5:.5f}' for i in range($2)))"); LARG=960 ALT=540 node pinta.mjs ./t.mjs ./fq/ 5 $1@$ts; done; echo FIM
