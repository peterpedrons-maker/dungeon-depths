L=/tmp/claude-0/s/744101831698/scratchpad/loja; cd /home/user/dungeon-depths/apps/sentenca
set -- "$@"; timeout 100 node tools/loja/capa.mjs $L/a "$@" && python3 tools/loja/capa.py $L/a $L/f && python3 - <<'P'
from PIL import Image
L='/tmp/claude-0/s/744101831698/scratchpad/loja/'
o=lambda n:Image.open(L+'f/'+n+'.png')
f=Image.new('RGB',(1960,2120),'#22222a')
f.paste(o('topo'),(10,10)); f.paste(o('pequena'),(10,450)); f.paste(o('pequena').resize((120,45),1),(490,450)); f.paste(o('pequena').resize((231,87),1),(490,510))
f.paste(o('principal').resize((924,530),1),(10,640)); f.paste(o('vertical'),(950,10)); f.paste(o('biblioteca').resize((400,600),1),(1400-440+0,920))
f.paste(o('fundo_biblioteca').resize((1940,626),0),(10,1540)) if False else f.paste(o('fundo_biblioteca').resize((1540,497),1),(10,1540))
f.paste(o('fundo_pagina').resize((560,315),1),(1380,1190)); f.save(L+'folha.png')
P
