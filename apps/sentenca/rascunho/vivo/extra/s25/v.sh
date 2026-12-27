cd /tmp/claude-0/s/744101831698/scratchpad; node s25/faz.mjs || exit 1
L=/home/user/dungeon-depths/apps/sentenca/loja/conquistas
montage S25_[abc].png S25_[abc]_apagada.png -tile 3x -filter point -geometry 512x512+4+4 -background '#1b2838' s25/g.png
montage $L/S23.png $L/S24.png S25_[abc].png $L/S26.png $L/S27.png $L/S28.png $L/S35.png $L/S23_apagada.png $L/S24_apagada.png S25_[abc]_apagada.png $L/S2[678]_apagada.png $L/S35_apagada.png -tile 9x -filter box -resize 64x64 -geometry 64x64+5+5 -background '#1b2838' s25/p.png
convert s25/p.png -filter point -resize 200% s25/p2.png
