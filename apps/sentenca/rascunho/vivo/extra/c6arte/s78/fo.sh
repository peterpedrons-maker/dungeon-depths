#!/bin/bash
# uso: fo.sh saida cols fotos...
cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
o=$1; c=$2; shift 2
python3 folha.py $o $c "$@"; python3 -c "
from PIL import Image
im=Image.open('$o');im.thumbnail((2000,2000));im.save('$o')"
