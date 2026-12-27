cd /home/user/dungeon-depths/apps/sentenca/loja/conquistas; S=/tmp/claude-0/s/744101831698/scratchpad
L="S11.png S12.png S25.png $S/S13_face_alternativa.png S11_apagada.png S12_apagada.png S25_apagada.png $S/S13_face_alternativa_apagada.png"
montage $L -tile 4x -filter point -geometry 384x384+4+4 $S/a.png
montage S09.png S10.png S11.png S12.png S13.png $S/S13_face_alternativa.png S14.png S15.png S24.png S25.png S26.png S28.png S0[9]_apagada.png S10_apagada.png S11_apagada.png S12_apagada.png S13_apagada.png $S/S13_face_alternativa_apagada.png S14_apagada.png S15_apagada.png S24_apagada.png S25_apagada.png S26_apagada.png S28_apagada.png -tile 12x -filter point -geometry 64x64+4+4 -background '#1b2838' $S/a64.png
