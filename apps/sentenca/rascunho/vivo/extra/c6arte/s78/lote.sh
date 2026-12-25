cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
for s in $1; do VW=1280 VH=720 ESP=60 SEM=$s NP=150 IRP=letramiuda ABERTA=1 timeout 1500 node varre78.mjs x sorte > s78/sorte_$s.log 2>&1; done
