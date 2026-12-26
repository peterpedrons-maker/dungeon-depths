cd /tmp/claude-0/s/744101831698/scratchpad/filme5; mkdir -p fv
for p in "4 156" "9 132" "14 180"; do set -- $p; for ((a=0;a<$2;a+=26)); do b=$((a+26)); [ $b -gt $2 ] && b=$2; ts=$(python3 -c "print(','.join(f'{i/24+1e-5:.5f}' for i in range($a,$b)))"); LARG=1920 ALT=1080 node pinta.mjs ./video.mjs ./fv/ 5 $1@$ts; done; done; echo FIM
