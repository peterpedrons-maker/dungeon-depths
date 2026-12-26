S=/tmp/claude-0/s/744101831698/scratchpad
while pgrep -f "filma.mjs lancar" >/dev/null; do sleep 3; done
(cd /home/user/dungeon-depths/apps/sentenca && $S/vez.sh timeout 1800 node tools/verify_c7_jogo.mjs --so volta --finais lancar > $S/sec/v2.log 2>&1)
cd $S/sec
for f in conf denovo; do
../vez.sh timeout 1200 node comp.mjs 5333 $f h_$f > h_$f.log 2>&1
../vez.sh timeout 1200 node comp.mjs 5321 $f n_$f > n_$f.log 2>&1
done
../vez.sh timeout 900 node comp.mjs 5321 nao n2_nao > n2_nao.log 2>&1
