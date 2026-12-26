cd /tmp/claude-0/s/744101831698/scratchpad/filme5
until grep -q FIM vf_002/diario.txt; do sleep 4; done
nice -n 5 node filma.mjs ./final3.mjs vf_003 1920 1080 24 3 6
