until grep -q FIM /tmp/claude-0/s/744101831698/scratchpad/steam/g_parede.log; do sleep 3; done
cd /home/user/dungeon-depths/apps/sentenca; export TW=1280 TH=720 FPS=30
TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/ta/ timeout 600 node tools/trailer/steam/grava.mjs teste_pisca
LISO=9987 TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/tb/ timeout 600 node tools/trailer/steam/grava.mjs teste_pisca
TRAILER_OUT=/tmp/claude-0/s/744101831698/scratchpad/steam/out/ timeout 1200 node tools/trailer/steam/grava.mjs parede_fim
echo FIM2
