cd /tmp/claude-0/s/744101831698/scratchpad/som1314c6
F="volume=3dB,alimiter=limit=0.89:level=disabled"
g(){ ffmpeg -y -v error -t $3 -i t/od/$1.wav -af "afade=t=in:d=0.25,afade=t=out:st=$(($3-2)):d=2,$F" -b:a 160k $2; }
g s13 sala_13.mp3 36; g s14_sem sala_14_SEM_tema.mp3 40; g s14_com sala_14_COM_tema.mp3 40
for f in *.mp3; do echo $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f) $(ffmpeg -hide_banner -i $f -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|Peak:' | tail -2 | tr -s ' '); done
