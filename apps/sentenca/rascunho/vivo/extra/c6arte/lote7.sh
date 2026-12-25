cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720 ESP=40
V=$(python3 - <<'P'
print(' '.join(f"{x},{z},{0.5-(x-0.5)*0.3:.2f},2.6,-26,{1 if -0.9<x<1.9 and z<-18.5 else 0}" for x in (0,1.5,3) for z in (-18.9,-16.6,-13.5,-11.2))+' '+' '.join(f"{0.5+l},{z},{0.5-l*2},2.6,-30,1" for l in (-.6,0,.6) for z in (-19.4,-19.8)))
P
)
for t in 1 2; do IRP=lanofundo ABERTA=1 SO="$V" timeout 800 node varre78.mjs x nada > s78/o_volta.log 2>&1; grep -q "Error" s78/o_volta.log || break; done
A="1,-1.6,-0.8,1.8,6,0 3.6,-9,-1.8,1.8,6,0 -0.3,-0.6,-0.3,1.5,9,0 0.3,-0.2,-1.4,1.5,9,0 -0.25,0.6,-0.25,1.5,9,0 -1.6,-6,0.3,1.8,6,0 2.3,-3.5,-1.3,1.8,6,0 0.35,1.4,-1.4,1.5,9,0"
for t in 1 2; do IRP=corrente ABERTA=1 SO="$A" timeout 800 node varre78.mjs x nada > s78/o_s7sul.log 2>&1; grep -q "Error" s78/o_s7sul.log || break; done
echo fim > s78/o_fim.log
