#!/bin/bash
# a VERSÃO 3 (o começo é o jogador pegando o dado; nenhum lugar nem mecanismo se repete) (docs/TRAILER_ROTEIRO.md, «Versão 2»): monta a partir de out/v2/clips; 2730 quadros, 30 qps. uso: bash montar2.sh <saída.mp4>
set -e
D=$(cd "$(dirname "$0")" && pwd)
C=$D/../out/v2/clips
S=$D/../out/v2/seg3
OUTF=${1:-$D/../out/v2/trailer_v3.mp4}
F=$D/../../../public/fonts/mdd-pixel.otf
rm -rf "$S"; mkdir -p "$S"
enc="-c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -r 30"
N=0
seg() { N=$((N+1)); printf -v NAME "s%03d" $N; }
cut() { seg; ffmpeg -y -loglevel error -i "$C/$1.mp4" -vf "select='between(n\,$2\,$(($2+$3-1)))',setpts=N/30/TB,scale=1920:1080,fps=30$4" -frames:v $3 $enc -an "$S/$NAME.mp4"; }
black() { seg; ffmpeg -y -loglevel error -f lavfi -i color=black:s=1920x1080:r=30 -frames:v $1 $enc "$S/$NAME.mp4"; }
# texto branco no preto, uma ou duas linhas, letra GRANDE, entrando e saindo devagar
card() {
  seg; local n=$1 d=$(echo "$1/30" | bc -l) fi=$2 sz=$3 l1="$4" l2="$5"
  local a="alpha='max(0,min(1,min(t/$fi,($d-t)/$fi)))'"
  local vf
  if [ -n "$l2" ]; then
    vf="drawtext=fontfile=$F:text='$l1':fontsize=$sz:fontcolor=white:x=(w-text_w)/2:y=h/2-text_h-18:$a,drawtext=fontfile=$F:text='$l2':fontsize=$sz:fontcolor=white:x=(w-text_w)/2:y=h/2+18:$a"
  else
    vf="drawtext=fontfile=$F:text='$l1':fontsize=$sz:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2:$a"
  fi
  ffmpeg -y -loglevel error -f lavfi -i color=black:s=1920x1080:r=30 -vf "$vf" -frames:v $n $enc "$S/$NAME.mp4"
}
P4=",colorlevels=rimin=0.1:gimin=0.1:bimin=0.1,drawbox=x=0:y=0:w=330:h=1080:color=black:t=fill,drawbox=x=1620:y=0:w=300:h=1080:color=black:t=fill"
black 120                                  # 0:00–0:04 o preto (o baque)
cut c1 0 330 ",fade=in:st=0:d=0.5"         # 0:04–0:15 o dado no chão; ele sobe para a mão (0:07,63); de frente; o balão (10,2/11,4/12,6); o quase-sorriso (12,85)
card 150 0.45 84 "You were sentenced" "in a language you cannot read."   # 0:15–0:20
for e in e1 e3 e2 e7 e4 e5 e6 e8 e9 e10; do cut $e 3 66 ""; done   # 0:20–0:42 a exploração (2,2 s cada)
card 60 0.3 120 "Learn it."                # 0:42–0:44
cut p9a 3 33 ""; cut p9b 2 33 ""; cut p9c 3 33 ""; cut p9d 2 33 ""   # 0:44–0:56 onze mecanismos, onze salas
cut p9e 48 33 ""; cut p6 80 33 ""; cut m16 18 33 ""; cut m11 6 33 ""
cut m10 20 32 ""; cut m13 42 32 ""; cut m17 5 32 ""
card 60 0.3 120 "Go deeper."               # 0:56–0:58
for d in d3 d4 d5 d6; do cut $d 2 96 ""; done; cut p14 12 96 ""   # 0:58–1:14
cut p16 0 180 ""                           # 1:14–1:20
cut p17 0 210 ""                           # 1:20–1:27 (corte seco em 1:27,000)
cut p18 0 120 ""                           # 1:27–1:31
(cd "$S" && ls s*.mp4 | sort | sed "s/^/file '/;s/$/'/" > lista.txt)
ffmpeg -y -loglevel error -f concat -safe 0 -i "$S/lista.txt" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 30 -movflags +faststart -an "$OUTF"
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames,width,height,r_frame_rate -show_entries format=duration -of default=nw=1 "$OUTF"
