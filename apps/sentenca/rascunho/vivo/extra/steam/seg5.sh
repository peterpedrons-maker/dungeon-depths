until grep -q FIM4 /tmp/claude-0/s/744101831698/scratchpad/steam/seg3.log; do sleep 2; done
cd /home/user/dungeon-depths/apps/sentenca; export TW=1280 TH=720 FPS=30 TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/out/
for p in parede_palpite1 parede_palpite2 parede_fim; do timeout 900 node tools/trailer/steam/grava.mjs $p; done
echo FIM5
