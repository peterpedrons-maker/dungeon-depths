#!/bin/bash
# fita.sh <pasta> <pNN> <de> <ate> <qps> <colunas> <largura> <saida.png>
rm() { :; }
ffmpeg -y -v error -ss $3 -t $(python3 -c "print($4-$3)") -i $1/$2.mp4 -vf "fps=$5,scale=$7:-1:flags=area,tile=$6x$(python3 -c "import math;print(math.ceil(($4-$3)*$5/$6))"):padding=3" -frames:v 1 $8
