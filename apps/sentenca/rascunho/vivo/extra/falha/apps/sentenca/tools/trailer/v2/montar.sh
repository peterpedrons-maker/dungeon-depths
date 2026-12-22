#!/bin/bash
# monta o trailer (sem áudio) a partir de out/v2/clips: os tempos EXATOS do roteiro (docs/TRAILER_ROTEIRO.md), 30 qps, 1920×1080
# uso: bash montar.sh <saída.mp4> [p9e_início]
set -e
C=$(dirname "$0")/../out/v2/clips
S=$(dirname "$0")/../out/v2/seg
OUTF=${1:-$(dirname "$0")/../out/v2/trailer_video.mp4}
E9=${2:-40}
F=$(dirname "$0")/../../../public/fonts/mdd-pixel.otf
mkdir -p "$S"
enc="-c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -r 30"
# um trecho de um clipe: quadros [a, a+n)
cut() { ffmpeg -y -loglevel error -i "$C/$1.mp4" -vf "select='between(n\,$2\,$(($2+$3-1)))',setpts=N/30/TB,scale=1920:1080,fps=30$4" -frames:v $3 $enc -an "$S/$5.mp4"; }
black() { ffmpeg -y -loglevel error -f lavfi -i color=black:s=1920x1080:r=30 -frames:v $1 $enc "$S/$2.mp4"; }
card() { # texto branco, centrado, no preto, entrando e saindo devagar
  local n=$1 txt="$2" out=$3 d=$(echo "$1/30" | bc -l) fi=$4
  ffmpeg -y -loglevel error -f lavfi -i color=black:s=1920x1080:r=30 -vf "drawtext=fontfile=$F:text='$txt':fontsize=48:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2:alpha='max(0,min(1,min(t/$fi,($d-t)/$fi)))'" -frames:v $n $enc "$S/$out.mp4"
}
black 120 s01
cut p2_raw 85 180 ",fade=in:st=0:d=0.6" s02
cut p3_raw 68 120 "" s03
cut p4 0 150 ",colorlevels=rimin=0.1:gimin=0.1:bimin=0.1,drawbox=x=0:y=0:w=330:h=1080:color=black:t=fill,drawbox=x=1620:y=0:w=300:h=1080:color=black:t=fill" s04
cut p5 0 180 "" s05
cut p6 0 210 "" s06
cut p7 0 90 "" s07
card 120 "You were sentenced in a language you cannot read." s08 0.45
cut p9a 0 36 "" s09a
cut p9b 0 36 "" s09b
cut p9c 0 36 "" s09c
cut p9d 0 36 "" s09d
cut p9e $E9 36 "" s09e
cut p10 0 120 "" s10
card 60 "Learn it." s11 0.3
cut p12 0 210 ",fade=in:st=0:d=0.4" s12
cut p13 0 270 "" s13
cut p14 0 120 "" s14
card 90 "Write back." s15 0.4
cut p16 0 180 "" s16
cut p17 0 210 "" s17
cut p18 0 120 "" s18
(cd "$S" && ls s*.mp4 | sort | sed "s/^/file '/;s/$/'/" > lista.txt)
ffmpeg -y -loglevel error -f concat -safe 0 -i "$S/lista.txt" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 30 -movflags +faststart -an "$OUTF"
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames,width,height,r_frame_rate -show_entries format=duration -of default=nw=1 "$OUTF"
