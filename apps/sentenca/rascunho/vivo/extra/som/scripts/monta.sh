cd /tmp/claude-0/s/744101831698/scratchpad/som
# volume real do jogo: sem normalizar nada; so cortes e fades nas pontas
ffmpeg -v error -y -i wav/a1.wav -i wav/a2.wav -i wav/a3.wav -filter_complex "[0]atrim=2:44,asetpts=N/SR/TB,afade=t=in:d=0.5,afade=t=out:st=41:d=1[a];[1]atrim=2:38,asetpts=N/SR/TB,afade=t=in:d=0.5,afade=t=out:st=35:d=1[b];[2]atrim=2:38,asetpts=N/SR/TB,afade=t=in:d=0.5,afade=t=out:st=35:d=1[c];[a][b][c]concat=n=3:v=0:a=1" -b:a 160k tema_escrivao.mp3
ffmpeg -v error -y -i wav/b1.wav -i wav/b2.wav -i wav/b3.wav -filter_complex "[0][1][2]concat=n=3:v=0:a=1" -b:a 160k efeitos_novos.mp3
ls -la *.mp3; for f in *.mp3; do ffprobe -v error -show_entries format=duration -of csv=p=0 $f; ffmpeg -nostats -i $f -af ebur128 -f null - 2>&1 | grep "I:" | tail -1; done
