cd /home/user/dungeon-depths/apps/sentenca; D=/tmp/claude-0/s/744101831698/scratchpad/steam/final; export FPS=60 TW=1920 TH=1080
for l in pt en es; do t=$D/tmp/${l}_logo2; mkdir -p $t; ( TLANG=$l TRAILER_OUT=$t/ node tools/trailer/steam/cartoes.mjs logo > $t/log 2>&1 && mv $t/clips/cartao_logo.mp4 $D/$l/clips/ && echo "ok $l $(date -u +%H:%M:%S)" || { echo "FALHOU $l"; tail -n 2 $t/log; } ); done
