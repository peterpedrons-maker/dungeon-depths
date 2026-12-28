#!/bin/bash
# tiras.sh <plano>: a folha de fotos tirada do proprio clipe
cd /tmp/claude-0/s/744101831698/scratchpad/steam/mundo; mkdir -p folhas
ffmpeg -y -loglevel error -i clips/$1.mp4 -vf "select='not(mod(n,10))',scale=480:-1,tile=6x1" -frames:v 1 folhas/$1.jpg; ffprobe -v error -show_entries stream=width,height,nb_frames,duration -of csv=p=0 clips/$1.mp4
