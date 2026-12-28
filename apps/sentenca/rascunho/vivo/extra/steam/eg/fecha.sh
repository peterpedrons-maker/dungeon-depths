cd /home/user/dungeon-depths/apps/sentenca; F=/tmp/claude-0/s/744101831698/scratchpad/steam/final; E=/tmp/claude-0/s/744101831698/scratchpad/env; mkdir -p $E
leve() { nice ffmpeg -y -loglevel error -i $F/sentenca_trailer_$1.mp4 -c:v libx264 -preset veryfast -b:v 12M -maxrate 20M -bufsize 30M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart $E/$2; }
while pgrep -f "[m]onta.py" >/dev/null; do sleep 2; done
nice python3 tools/trailer/steam/monta.py $F/es/clips,$F/comum/clips $F/musica.wav $F/sentenca_trailer_es.mp4 1920x1080 60 > $F/../eg/m_es.log 2>&1 &
leve pt sentenca_trailer_1_portugues.mp4; leve en sentenca_trailer_2_ingles.mp4; wait
leve es sentenca_trailer_3_espanhol.mp4
rm -rf tools/trailer/steam/__pycache__
for f in $E/sentenca_trailer_[123]_*.mp4; do echo "$f $(stat -c %s $f) $(ffprobe -v error -show_entries stream=codec_name,pix_fmt,r_frame_rate,duration -of csv=p=0 $f | tr '\n' ' ') $(ffmpeg -nostats -i $f -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):' | tail -2 | tr -s ' \n' ' ')"; done
