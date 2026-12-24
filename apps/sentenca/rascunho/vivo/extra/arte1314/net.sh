# net.sh prefixo base: a rede apagada vista da beira, do lugar do verificador, e um recorte 3x
cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; export BASE=$2; rm -f t/$1_n*.png
for k in 1; do APAGA=1 RAPIDO=1 W=1280 H=720 ESP=2500 timeout 170 node foto.mjs abeira t/$1 "js:import('/src/scene/rooms/c5abismo.ts').then(m=>{Object.defineProperty(m.FOGOS_S12,'on',{get:()=>[false,false,false,false],set(){}});return 1})" t:3500 n1:3.4,-.75,-8.5,-13,21 n2:8,-.75,-7,-9,24 2>&1 | grep "^n" ; [ -f t/$1_n2.png ] && break; done
python3 -c "
from PIL import Image
a=Image.open('t/$1_n1.png').crop((380,200,960,600)).resize((1160,800),0); a.save('t/$1_c.png')"
