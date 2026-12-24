cd /tmp/claude-0/s/744101831698/scratchpad/arte1314
if [ "$1" = a ]; then
RAPIDO=1 ESP=60 W=1280 H=720 timeout 119 node foto.mjs oabismo t/k "js:window.__cenaK=0" t:2500 "js:window.__mdd.setFlag('nota5')" "js:window.__cenaK=1" t:900 F:a1 "js:window.__cenaK=0" "p1:9.5,-3.3,12.4,12.55,-5.75,10.75" "p0:9.9,-4.0,12.4,12.45,-5.6,10.6"
else
ESPERA='js:new Promise(k=>{const t=setInterval(()=>{const c=window.__c5abismo.cena();if(c.f==="olha"){window.__cenaK=.1;clearInterval(t);k(c)}},5)})'
RAPIDO=1 ESP=100 W=1280 H=720 timeout 119 node foto.mjs oabismo t/k "js:window.__cenaK=0" "z:8,-1.55,11.9,12.4,-5.6,11" "js:window.__mdd.setFlag('nota5')" "js:window.__cenaK=1" "$ESPERA" t:4500 F:p2 t:800 F:p3 t:800 F:p4 t:800 F:p5 t:1200 F:p6 "js:window.__cenaK=1" t:2300 F:p7 t:300 F:p8 t:300 F:p9
python3 junta.py t/k.png t/k_{a1,p1,p0,p2,p3,p4,p5,p6,p7}.png
fi
