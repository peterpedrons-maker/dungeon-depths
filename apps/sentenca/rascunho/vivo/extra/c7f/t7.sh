cd /home/user/dungeon-depths/apps/sentenca
c=$1; shift
for v in $(seq 15); do /tmp/claude-0/s/744101831698/scratchpad/vez.sh /tmp/claude-0/s/744101831698/scratchpad/c7f/folga.sh timeout 3000 node tools/verify_c7_jogo.mjs --so $c $* > /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log 2>&1; r=$?; grep -q "crashed\|has been closed" /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log || break; echo "caiu $(free -m | sed -n 2p)" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/quedas.txt; sleep 5; done
echo "saida $r (tentativa $v)" >> /tmp/claude-0/s/744101831698/scratchpad/c7f/$c.log
