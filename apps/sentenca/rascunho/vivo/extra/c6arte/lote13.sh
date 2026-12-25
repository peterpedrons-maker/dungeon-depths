cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
until [ -f s910/l12_fim ]; do sleep 5; done
r() { n=$1; c=$2; shift 2; for t in 1 2 3; do env "$@" timeout 1700 node varre79.mjs x $c > s78/t_$n.log 2>&1; grep -q "Error" s78/t_$n.log || break; done; }
r s8de9 s8de9 IRP=vistacansada
r s9de8 s9de8 IRP=lanofundo
SOMB=baixas r baixas_s9de10 s9de10 IRP=malcontado
echo fim > s910/l13_fim
