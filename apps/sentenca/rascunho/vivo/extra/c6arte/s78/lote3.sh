cd /tmp/claude-0/s/744101831698/scratchpad/c6arte; export VW=1280 VH=720
r() { n=$1; shift; env "$@" timeout 1500 node varre78.mjs x $C > s78/pr_$n.log 2>&1; }
C=s6anda; r anda IRP=corrente ABERTA=1 ABRE=2200 ESP=30
C=s6dentro; r dentro_L1 IRP=corrente ESP=30 ANDA=3.1,-13,3.1,1.9,-16
C=s6dentro; r dentro_V IRP=corrente ESP=60 ANDA=-1,-14.2,-3.6,2.2,-14.2
C=s6dentro; r dentro IRP=corrente ESP=60
C=s6dentro; r dentro_aberta IRP=corrente ABERTA=1 ABRE=600 ESP=30
C=sorte; r sorte1 IRP=letramiuda ABERTA=1 ESP=60 SEM=1 NP=150
C=sorte; r sorte3 IRP=letramiuda ABERTA=1 ESP=60 SEM=3 NP=150
C=s7; r s7 IRP=corrente ABERTA=1 ESP=60
C=s8; r s8 IRP=letramiuda ABERTA=1 ESP=60
C=volta; r volta IRP=lanofundo ABERTA=1 ESP=60
echo fim > s78/pr_fim.log
