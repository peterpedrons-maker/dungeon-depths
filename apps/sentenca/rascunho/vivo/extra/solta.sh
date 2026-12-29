S0=/tmp/claude-0/s/744101831698/scratchpad; cd /home/user/dungeon-depths
until [ -f $S0/v7volta.res ] && grep -q "^saida" $S0/v452f.log; do sleep 2; done
cat $S0/v7volta.res; tail -n 2 $S0/v452f.log
grep -q "^volta 0" $S0/v7volta.res && grep -q "^saida 0" $S0/v452f.log || { echo "NÃO PUBLICO"; grep "✗" $S0/v7_volta.log; exit 1; }
for f in $(cat $S0/pub/lista); do cmp -s apps/sentenca/$f $S0/pub/apps/sentenca/$f || { echo "mudou depois: $f"; exit 1; }; done
git fetch -q origin claude/criar-algo-9inrfg; [ -n "$(git log --oneline HEAD..FETCH_HEAD)" ] && { echo "o remoto andou"; git log --oneline HEAD..FETCH_HEAD | head; exit 1; }
timeout 170 flock /tmp/rascunho.lock bash $S0/publica.sh "sentenca v452: sem rede de terceiros, janela de salvos, Configurações padronizadas e o pixel de um tamanho só" | tail -4
for i in $(seq 60); do v=$(curl -s "https://peterpedrons-maker.github.io/dungeon-depths/sentenca/sw.js?x=$RANDOM" | grep -o "sentenca-v[0-9]*" | head -1); [ "$v" = sentenca-v452 ] && break; sleep 10; done; echo "no ar: $v"
