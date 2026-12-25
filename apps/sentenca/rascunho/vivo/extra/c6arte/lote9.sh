cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
r() { n=$1; c=$2; shift 2; for t in 1 2 3; do env "$@" timeout 1700 node varre79.mjs x $c > s78/q_$n.log 2>&1; grep -q "Error" s78/q_$n.log || break; done; }
r volta volta IRP=lanofundo ABERTA=1
r s7sul s7 IRP=corrente ABERTA=1
r s7norte s6fora IRP=letramiuda ABERTA=1
r s8 s8 IRP=letramiuda ABERTA=1
echo fim > s78/q_fim.log
