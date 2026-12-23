cd /home/user/dungeon-depths/apps/sentenca
for f in $(sed 's/.*tools/tools/' /tmp/claude-0/s/744101831698/scratchpad/ver/lista | awk '/c2_lacuna/{p=1;next}p'); do n=$(basename $f); grep -q "ok $n" /tmp/claude-0/s/744101831698/scratchpad/ver/res || echo $f; done | xargs -P2 -I{} sh -c 'n=$(basename {}); if node {} > /tmp/claude-0/s/744101831698/scratchpad/ver/$n.log 2>&1; then echo ok $n; else echo FALHOU $n; fi >> /tmp/claude-0/s/744101831698/scratchpad/ver/res'
echo FIM >> /tmp/claude-0/s/744101831698/scratchpad/ver/res
