#!/bin/bash
# o programa EMPACOTADO, como o jogador abre
S0=/tmp/claude-0/s/744101831698/scratchpad; C=$(mktemp -d); mkdir -p $C/Sentenca/salvos
echo '{"versao":1,"dados":{"mdd-config-v1":"{\"lang\":\"en\",\"langChosen\":true,\"quality\":\"baixa\",\"shadows\":\"desligadas\",\"fullscreen\":true}"}}' > $C/Sentenca/salvos/sentenca.json
cd /home/user/dungeon-depths/apps/sentenca/instalavel/fora/Sentenca-linux-x64
XDG_CONFIG_HOME=$C ./Sentenca --no-sandbox --remote-debugging-port=9333 --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist > $S0/inst3/pac.out 2>&1 &
P=$!
for t in 10 40 80; do sleep $([ $t = 10 ] && echo 10 || echo 35); ffmpeg -y -loglevel error -f x11grab -video_size 960x540 -i $DISPLAY -frames:v 1 $S0/inst3/pac_$t.png; done
echo "porta de depuração: $(curl -s -m 3 -o /dev/null -w '%{http_code}' --noproxy '*' http://127.0.0.1:9333/json)"
kill -0 $P && echo "aberto aos 80 s"; kill $P; sleep 2; find $C/Sentenca -maxdepth 2 -newer $0 -name "*.json*" | sed "s#$C/##"
