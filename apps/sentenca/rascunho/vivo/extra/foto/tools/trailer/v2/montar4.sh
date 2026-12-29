#!/bin/bash
# a VERSÃO 4 (docs/TRAILER_ROTEIRO.md, «Versão 4»): 2340 quadros (1:18,000), 30 qps. uso: bash montar4.sh <saída.mp4>
set -e
D=$(cd "$(dirname "$0")" && pwd)
C=$D/../out/v2/clips
S=$D/../out/v2/seg4
OUTF=${1:-$D/../out/v2/trailer_v4.mp4}
F=$D/../../../public/fonts/mdd-pixel.otf
rm -rf "$S"; mkdir -p "$S"
enc="-c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -r 30"
N=0
seg() { N=$((N+1)); printf -v NAME "s%03d" $N; }
cut() { seg; ffmpeg -y -loglevel error -i "$C/$1.mp4" -vf "select='between(n\,$2\,$(($2+$3-1)))',setpts=N/30/TB,scale=1920:1080,fps=30$4" -frames:v $3 $enc -an "$S/$NAME.mp4"; }
solid() { seg; ffmpeg -y -loglevel error -f lavfi -i color=$2:s=1920x1080:r=30 -frames:v $1 $enc "$S/$NAME.mp4"; }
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
solid 90 black                                   # 0:00–0:03
cut q ${Q0:-3} 90 ""                             # 0:03–0:06 a queda (corte seco antes do chão)
solid 30 black                                   # 0:06–0:07
card 90 0.4 84 "You were sentenced" "in a language you cannot read."   # 0:07–0:10
cut c1 180 150 ""                                # 0:10–0:15 o dado de frente; glifos 10,2/11,4/12,6; quase-sorriso 12,85
cut b1 4 60 ""; cut b2 4 60 ""; cut b3 4 60 ""   # 0:15–0:21 três braseiros
cut l ${L0:-3} 120 ""                            # 0:21–0:25 a lousa
cut p ${P0:-3} 120 ""                            # 0:25–0:29 a placa
cut tf 0 270 ",fade=in:st=0:d=0.5"                                  # 0:29–0:38 a frase do giz e a porta
card 90 0.4 120 "Go deeper."                     # 0:38–0:41
seg; ffmpeg -y -loglevel error -i "$C/d.mp4" -filter_complex "[0]select='between(n\,3\,152)',setpts=N/30/TB,scale=1920:1080,split[a][b];[a]colorbalance=rs=0.10:gs=0.02:bs=-0.10:rm=0.08:bm=-0.08[w];[b]colorbalance=rs=-0.10:gs=-0.02:bs=0.14:rm=-0.08:bm=0.10,eq=saturation=0.7[c];[w][c]blend=all_expr='A*(1-min(1,T/5))+B*min(1,T/5)'" -frames:v 150 $enc -an "$S/$NAME.mp4"   # 0:41–0:46 a descida, do quente ao frio
cut n 3 90 ",eq=saturation=1.8:contrast=1.2:brightness=-0.03,colorbalance=rh=0.10:gh=0.05:bh=-0.10,fade=in:st=0:d=0.6"                 # 0:46–0:49 o nicho
cut d5 20 60 ""; cut d3 20 60 ""; cut d6 20 60 "" # 0:49–0:55 três lugares fundos
cut p16 0 150 ""                                 # 0:55–1:00 o corredor que se desfaz
cut p16 150 30 ",fade=out:st=0:d=1:color=white"  # 1:00–1:01 a luz toma a tela
solid 30 white                                   # 1:01–1:02 e então tudo apaga (o corte para o escuro)
cut e 3 210 ",colorlevels=rimin=0.1:gimin=0.1:bimin=0.1:romax=0.55:gomax=0.55:bomax=0.6,crop=1860:1046:30+if(lt(n\,147)\,7*sin(2*PI*n/36)\,16*sin(n*2.7)*max(0\,1-(n-147)/45)):17+if(lt(n\,147)\,6*abs(sin(2*PI*n/36))\,11*sin(n*3.9)*max(0\,1-(n-147)/45)),scale=1920:1080"   # 1:02–1:09 o escuro; o tremor em 1:06,9
cut jzr 0 180 ""                                  # 1:09–1:15 o Juiz por partes
cut p18 0 90 ",fade=out:st=2.55:d=0.45"          # 1:15–1:18 o logo
(cd "$S" && ls s*.mp4 | sort | sed "s/^/file '/;s/$/'/" > lista.txt)
ffmpeg -y -loglevel error -f concat -safe 0 -i "$S/lista.txt" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 30 -movflags +faststart -an "$OUTF"
ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames,width,height,r_frame_rate -show_entries format=duration -of default=nw=1 "$OUTF"
