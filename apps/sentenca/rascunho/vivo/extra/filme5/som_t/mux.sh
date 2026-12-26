#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/filme5
nice -n 15 ffmpeg -v error -y -i tamanho_unico_inteiro_2.mp4 -ss 1 -i som_t/b_tudo.wav -filter_complex "[0:v]tpad=stop_mode=clone:stop_duration=7,fade=t=out:st=91.6:d=1.4[v];[1:a]atrim=0:93,asetpts=PTS-STARTPTS,volume=8dB,alimiter=limit=0.89:level=disabled,afade=t=out:st=92:d=1[a]" -map "[v]" -map "[a]" -t 93 -c:v libx264 -preset faster -b:v 5200k -maxrate 9000k -bufsize 18000k -pix_fmt yuv420p -threads 2 -c:a aac -b:a 192k -movflags +faststart som_t/novo.mp4 > som_t/mux.log 2>&1
echo FIM $? >> som_t/mux.log
[ -s som_t/novo.mp4 ] && ffmpeg -v error -i som_t/novo.mp4 -f null - > som_t/dec.log 2>&1 && mv som_t/novo.mp4 tamanho_unico_com_som.mp4; echo PRONTO >> som_t/mux.log
