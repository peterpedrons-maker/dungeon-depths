# memo.sh <roteiro.cjs> <saida>: roda e anota a memória somada do navegador (MB) a cada 4 s
export NODE_PATH=$(npm root -g); node $1 > $2 2>&1 & P=$!; T=0
while kill -0 $P 2>/dev/null && [ $T -lt 300 ]; do sleep 4; T=$((T+4)); M=$(ps -eo rss,args | grep -i "[h]eadless_shell\|[c]hrome" | awk '{s+=$1} END {print int(s/1024)}'); echo "mem $T $M" >> $2; [ "${M:-0}" -gt 11000 ] && { echo "PASSOU DE 11 GB" >> $2; pkill -9 -P $P; kill -9 $P; pkill -9 -f headless_shell; }; done; kill -9 $P 2>/dev/null; pkill -9 -f headless_shell; echo FIM >> $2
