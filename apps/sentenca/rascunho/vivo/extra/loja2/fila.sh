cd /home/user/dungeon-depths/apps/sentenca; export FPS=30 TW=1920 TH=1080
F=/tmp/claude-0/s/744101831698/scratchpad/loja2/fin
g(){ L=$1; shift; for x in "$@"; do TLANG=$L TRAILER_OUT=$F/$L/ timeout 900 node tools/trailer/steam/grava_loja.mjs $x >> $F/log 2>&1; done; }
case $1 in 1) g pt loja_palpites loja_eco loja_verde;; 2) g en loja_palpites; g pt loja_parede loja_peso loja_casacheia;; 3) g es loja_palpites; g pt loja_erro loja_fogo loja_cinza;; esac; echo "fila $1 fim" >> $F/log
