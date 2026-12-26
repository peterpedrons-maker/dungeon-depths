#!/bin/bash
# junta.sh <id> <nome do arquivo>
cd /tmp/claude-0/s/744101831698/scratchpad/vfim; ffmpeg -v error -y -i $1_mudo.mp4 -ss 1 -i $1.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 21 -pix_fmt yuv420p -af "afade=t=in:d=0.05" -c:a aac -b:a 192k -shortest -movflags +faststart "$2"; ls -la "$2"; ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$2"
