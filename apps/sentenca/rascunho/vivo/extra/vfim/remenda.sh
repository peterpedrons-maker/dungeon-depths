#!/bin/bash
# remenda.sh <id> <quadros novos> <nome> : troca os primeiros N quadros (a emenda cai num corte de plano) e guarda o som
cd /tmp/claude-0/s/744101831698/scratchpad/vfim
ffmpeg -v error -y -i seg/$1_mudo.mp4 -i $1_mudo.mp4 -ss 1 -i $1.wav -filter_complex "[0:v]trim=end_frame=$2,setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=$2,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 2:a -r 24 -c:v libx264 -preset fast -crf 21 -pix_fmt yuv420p -af "afade=t=in:d=0.05" -c:a aac -b:a 192k -shortest -movflags +faststart "$3"
echo "$3 $(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets,duration -of csv=p=0 "$3") antes $(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $1_mudo.mp4)"
