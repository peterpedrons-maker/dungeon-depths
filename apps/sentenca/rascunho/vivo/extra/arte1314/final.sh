cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; export PY=24 PZ=-26
sed -i 's/timeout 100 node/timeout 240 node/g; s/ac:10.95,-1.0,19.5,-8.5,12/ac:11.25,3.7,18.5,-9,12/' ab.sh
sed -i 's/timeout 118/timeout 240/' boca2.sh
rep(){ for k in 1 2 3; do rm -f "$1"; shift_=$1; "${@:2}"; [ -f "$shift_" ] && return; done; }
rep t/j9_pe.png bash jan.sh j9
rep t/df_10.png timeout 280 node desce.mjs t/df 5.7,.87,-12,9.8,-8 7.5 10
rep t/q9_p4.png bash perto.sh q9
rep t/k_4.png bash boca2.sh
rep t/novov_ac.png bash ab.sh novo http://127.0.0.1:5321
rep t/velhov_ac.png bash ab.sh velho http://127.0.0.1:5347
echo FIM
