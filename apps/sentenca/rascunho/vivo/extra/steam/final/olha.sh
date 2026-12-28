F=/tmp/claude-0/s/744101831698/scratchpad/steam/final; l=$1; V=$F/sentenca_trailer_$l.mp4; [ -f $V ] || { echo falta $l; exit; }
ffprobe -v error -show_entries stream=codec_name,pix_fmt,color_range,color_space,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $V
mkdir -p $F/q_$l; rm -f $F/q_$l/*; i=0; for t in ${2:-3 7 11 14.5 16.4 19 21.5 25 28.5 31 33 35 38.5 41 45 48.5 51.5 55 58 61.5 65 69 72.8 77 79.5}; do printf -v n %02d $i; ffmpeg -y -loglevel error -ss $t -i $V -frames:v 1 -vf scale=480:270 $F/q_$l/$n.png; i=$((i+1)); done
ffmpeg -y -loglevel error -i $F/q_$l/%02d.png -vf tile=5x5 -frames:v 1 $F/folha_$l.png
