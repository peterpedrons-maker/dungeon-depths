cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; rm -f t/k_*.png
W='js:new Promise(k=>{const t=setInterval(()=>{const c=window.__c5abismo.cena();if(c.rel>1.4){window.__cenaK=0;clearInterval(t);k(c)}},5)})'
R='js:new Promise(k=>{const t=setInterval(()=>{const c=window.__c5abismo.cena();if(c.s>16.2){window.__cenaK=0;clearInterval(t);k(c)}},5)})'
RAPIDO=1 ESP=60 W=1280 H=720 timeout 118 node foto.mjs oabismo t/k "js:window.__cenaK=0" t:2500 "js:window.__mdd.setFlag('nota5')" t:300 "js:window.__cenaK=.4" "$W" F:1 "2:8.1,-1.55,12.2,12.7,-6.4,11" "js:window.__cenaK=1" "$R" F:4 2>&1 | cut -c1-160
python3 junta.py t/k.png t/k_{1,2,4}.png
