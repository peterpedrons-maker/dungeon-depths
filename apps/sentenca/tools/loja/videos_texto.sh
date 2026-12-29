#!/bin/bash
# OS CINCO VÍDEOS CURTOS DO TEXTO DA PÁGINA («Sobre este jogo»). A Steam aceita MP4 ali, até 12 s, e pede 1170 px de largura e cor BT.709
# (partner.steamgames.com/doc/store/page/assets, lido em 29/12). Sem som. As cenas são gravadas só para isto: NENHUMA aparece no trailer (Pedro, 29/12).
# Gravar: TLANG=pt TRAILER_OUT=<pasta>/pt/ FPS=30 TW=1920 TH=1080 node tools/trailer/steam/grava_loja.mjs <plano>   (planos_loja.mjs; os palpites e o erro, nos 3 idiomas)
# Montar: bash tools/loja/videos_texto.sh <pasta> loja/videos          (junto sai a versão em GIF, 520 px, em loja/videos/gif: a reserva, se o painel recusar um MP4)
P=$1; S=$2; mkdir -p "$S/gif"
vid() { # nome qualidade cores-do-gif clipe:começo:duração …
  local n=$1 q=$2 k=$3; shift 3; local e=() f= i=0 c a b d
  for c in "$@"; do IFS=: read -r a b d <<< "$c"; e+=(-ss "$b" -t "$d" -i "$P/$a.mp4"); f+="[$i:v]fps=30,setsar=1[v$i];"; i=$((i + 1)); done
  for ((c = 0; c < i; c++)); do f+="[v$c]"; done
  f+="concat=n=$i:v=1"
  ffmpeg -y -loglevel error "${e[@]}" -filter_complex "${f},scale=1170:658:flags=area,format=yuv420p[p]" -map '[p]' -an -c:v libx264 -preset slow -crf "$q" -threads 2 \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart "$S/$n.mp4"
  ffmpeg -y -loglevel error "${e[@]}" -filter_complex "${f},fps=10,scale=520:-2:flags=area,split[a][b];[a]palettegen=max_colors=$k:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" "$S/gif/$n.gif"
  echo "$n: mp4 $(($(stat -c %s "$S/$n.mp4") / 1024)) KB, gif $(($(stat -c %s "$S/gif/$n.gif") / 1024)) KB"
}
vid 1_parede 22 40 pt/clips/loja_parede:0.2:4.4 &
vid 3_faces 26 56 pt/clips/loja_fogo:0:2.4 pt/clips/loja_peso:0.2:2.6 pt/clips/loja_eco:0:3.5 &
wait
vid 5_lugares 25 48 pt/clips/loja_verde:0:2.8 pt/clips/loja_casacheia:0:2.6 pt/clips/loja_cinza:0:2.6 &
wait
for l in pt en es; do vid 4_erro_$l 25 28 $l/clips/loja_erro:0:6.2 & done
wait
for l in pt en es; do vid 2_palpites_$l 21 40 $l/clips/loja_palpites:0:4 & done
wait
