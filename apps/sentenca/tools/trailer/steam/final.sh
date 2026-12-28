#!/bin/bash
# A gravação final (1920 × 1080, 60 quadros por segundo), em duas faixas ao mesmo tempo. Pode ser chamada de novo: pula o plano que já está pronto.
# uso (servidor 5321 no ar): bash tools/trailer/steam/final.sh <pasta de saída> <1|2>
#   <pasta>/comum = os planos sem texto (servem aos três idiomas); <pasta>/pt, en, es = o caderno, os palpites e os cartões de cada um
cd "$(dirname "$0")/../../.." || exit 1
D=$1; F=$2; export FPS=60 TW=1920 TH=1080
um() { # <pasta> <idioma> <gravador> <plano> <nome do clip>
  local d=$D/$1 t=$D/tmp/$1_$4; [ -f "$d/clips/$5.mp4" ] && return
  mkdir -p "$d/clips" "$d/som" "$t"
  TLANG=$2 TRAILER_OUT=$t/ node tools/trailer/steam/$3.mjs $4 > "$t/log" 2>&1
  if grep -q "FALHOU\|ERRO\|plano?" "$t/log" || [ ! -s "$t/clips/$5.mp4" ]; then echo "FALHOU $1 $4: $(tail -n 1 "$t/log" | cut -c1-200)"; return; fi
  [ -f "$t/som/$5.json" ] && mv "$t/som/$5.json" "$d/som/"
  mv "$t/clips/$5.mp4" "$d/clips/" && echo "ok $1 $4 $(date -u +%H:%M:%S)"
}
g() { um "$1" "${3:-pt}" grava "$2" "$2"; }
if [ "$F" = 1 ]; then
  g comum dado_acorda; g comum parede_a; g comum parede_b; g comum parede_abre
  for l in pt en es; do for p in caderno_porta caderno_ponte parede_palpite1 parede_palpite2; do g $l $p $l; done; done
else
  for p in puz_lanterna puz_relogio puz_cinza puz_entulho; do um comum pt grava_puzzle $p $p; done
  for p in mundo_agua mundo_cidade mundo_abismo; do um comum pt grava_mundo $p $p; done
  g comum ponte_peso; g comum mundo_escrivao; g comum fim_tunel; g comum fim_luz
  for l in pt en es; do for c in acha errou faces logo; do um $l $l cartoes $c cartao_$c; done; done
fi
echo "FAIXA $F PRONTA"
