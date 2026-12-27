cd /tmp/claude-0/s/744101831698/scratchpad; time node s25/faz2.mjs || exit 1
L=/home/user/dungeon-depths/apps/sentenca/loja/conquistas
montage S25_e1.png S25_e2.png -tile 2x -filter point -resize 512x512 -geometry 512x512+8+8 -background '#16131d' s25/l1.png
montage $L/S06.png $L/S24.png S25_e1.png S25_e2.png $L/S26.png $L/S28.png $L/S06_apagada.png $L/S24_apagada.png S25_e[12]_apagada.png $L/S26_apagada.png $L/S28_apagada.png -tile 6x -filter box -resize 64x64 -geometry 64x64+8+8 -background '#1b2838' s25/l2.png
convert s25/l1.png s25/l2.png -background '#16131d' -gravity center -append env/s25_ecos.png
montage S25_e1.png S25_e2.png S25_e1_apagada.png S25_e2_apagada.png -tile 2x -filter point -geometry 512x512+4+4 s25/g2.png
convert s25/l2.png -filter point -resize 200% s25/l22.png
