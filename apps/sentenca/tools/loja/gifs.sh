#!/bin/bash
# OS CINCO GIFS DA PÁGINA DA STEAM (loja/pagina.md, seção 2), cortados dos planos finais do trailer: cada um < 5 MB, os cinco < 15 MB.
# bash tools/loja/gifs.sh <pasta dos planos finais: comum, pt, en, es> <saída>
P=$1; S=$2; mkdir -p "$S"
gif() { # nome quadros-por-segundo clipe:começo:duração …
  local n=$1 q=$2; shift 2; local e=() f= i=0 c
  for c in "$@"; do IFS=: read -r a b d <<< "$c"; e+=(-ss "$b" -t "$d" -i "$P/$a.mp4"); f+="[$i:v]fps=$q,scale=520:-2:flags=area,setsar=1[v$i];"; i=$((i + 1)); done
  for ((c = 0; c < i; c++)); do f+="[v$c]"; done
  ffmpeg -y -loglevel error "${e[@]}" -filter_complex "${f}concat=n=$i:v=1,split[a][b];[a]palettegen=max_colors=${CORES:-48}:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" "$S/$n.gif"
  echo "$n $(($(stat -c %s "$S/$n.gif") / 1024)) KB"
}
CORES=40 gif 1_parede 10 comum/clips/parede_abre:0.3:4 &
CORES=96 gif 3_faces 10 comum/clips/face_fogo:0.6:1.9 comum/clips/ponte_peso:0.5:1.9 comum/clips/eco_ponte:1.2:2.4 &
wait
CORES=40 gif 4_erro 10 comum/clips/puz_entulho:0:3.2 &
CORES=64 gif 5_lugares 10 comum/clips/mundo_agua:0.2:2.3 comum/clips/mundo_cidade:0.4:2.7 &
wait
for l in pt en es; do gif 2_palpites_$l 10 $l/clips/caderno_porta:0:2.2 $l/clips/parede_palpite1:0.3:3.2 & done
wait
