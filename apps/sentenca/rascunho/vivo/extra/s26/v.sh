cd /tmp/claude-0/s/744101831698/scratchpad; node s26/faz.mjs || exit 1; L=/home/user/dungeon-depths/apps/sentenca/loja/conquistas
montage S26_[abc].png -tile 3x -filter point -resize 512x512 -geometry 512x512+8+8 -background '#16131d' s26/l1.png
montage $L/S23.png S26_[abc].png $L/S32.png $L/S34.png $L/S23_apagada.png S26_[abc]_apagada.png $L/S32_apagada.png $L/S34_apagada.png -tile 6x -filter box -resize 64x64 -geometry 64x64+8+8 -background '#1b2838' s26/l2.png
convert s26/l1.png s26/l2.png -background '#16131d' -gravity center -append +repage env/s26_opcoes.png
convert s26/l2.png -filter point -resize 300% s26/l3.png; convert s26/l1.png s26/l3.png -background '#16131d' -gravity center -append +repage s26/ver.png
