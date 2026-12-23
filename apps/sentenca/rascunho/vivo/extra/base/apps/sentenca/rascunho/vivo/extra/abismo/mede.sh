cd /home/user/dungeon-depths/apps/sentenca
O=/tmp/claude-0/s/744101831698/scratchpad/abismo
for de in beira parapeito fundo; do for a in "" "&aceso=1"; do for pc in "" "--pc"; do
 n="$de${a:+_aceso}${pc:+_pc}"
 timeout 200 node tools/verify_desempenho.mjs --url http://127.0.0.1:5321/ --salas 1-1 --query "&vitrine=abismo&de=$de$a" $pc --json $O/m_$n.json > $O/m_$n.txt 2>&1; echo "$n $?" >> $O/mede.log
done; done; done; echo FIM >> $O/mede.log
for v in agua cap4; do for pc in "" "--pc"; do timeout 200 node tools/verify_desempenho.mjs --url http://127.0.0.1:5321/ --salas 1-1 --query "&vitrine=$v" $pc --json $O/m_ref_$v${pc:+_pc}.json > $O/m_ref_$v${pc:+_pc}.txt 2>&1; done; done; echo FIM2 >> $O/mede.log
