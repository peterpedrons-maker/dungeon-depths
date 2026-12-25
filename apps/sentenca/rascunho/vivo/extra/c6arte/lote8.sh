cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
sed "s#(window.__q2 ?? 'altas')#'medias'#" varre78.mjs > varre79.mjs
A="1,-1.6,-0.8,1.8,6,0 3.6,-9,-1.8,1.8,6,0 -0.3,-0.6,-0.3,1.5,9,0 0.3,-0.2,-1.4,1.5,9,0 3.6,-9,-1.79,1.8,6,0 3.6,-9,-1.81,1.8,6,0 3.6,-9,-1.83,1.8,6,0 3.62,-9,-1.8,1.8,6,0"
r() { n=$1; shift; f=$1; shift; for t in 1 2; do env "$@" timeout 1500 node $f x $C > s78/p_$n.log 2>&1; grep -q "Error" s78/p_$n.log || break; done; }
C=nada r altas varre78.mjs IRP=corrente ABERTA=1 SO="$A"
C=s7 r s7sul varre79.mjs IRP=corrente ABERTA=1
C=volta r volta varre79.mjs IRP=lanofundo ABERTA=1
echo fim > s78/p_fim.log
