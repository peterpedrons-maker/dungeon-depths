cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; export PY=24 PZ=-26
rep(){ local f=$1; shift; for k in 1 2 3; do rm -f "$f"; "$@"; [ -f "$f" ] && return; done; }
rep t/j9_pe.png bash jan.sh j9
export BASE=http://127.0.0.1:5347; rep t/j0_pe.png bash jan.sh j0; unset BASE
rep t/df_10.png timeout 280 node desce.mjs t/df 5.7,.87,-12,9.8,-8 10
rep t/novob_ac.png bash ab.sh novo http://127.0.0.1:5321
rep t/nv_n2.png bash net.sh nv http://127.0.0.1:5321
cd /home/user/dungeon-depths/apps/sentenca
for s in parapeito abismo; do timeout 900 node tools/verify_c5_jogo.mjs --sala $s --url http://127.0.0.1:5321 > /tmp/claude-0/s/744101831698/scratchpad/arte1314/t/jogo_$s.log 2>&1; echo jogo $s $?; done
echo FIM
