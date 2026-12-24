cd /tmp/claude-0/s/744101831698/scratchpad/arte1314
P='js:window.__cenaK=0'; V='js:window.__cenaK=1'
Q='js:new Promise(k=>{const t=setInterval(()=>{const c=window.__c5abismo.cena();if(c.f==="espera"){clearInterval(t);setTimeout(()=>{window.__cenaK=0;k(c)},700)}},5)})'
E='js:new Promise(k=>{const t=setInterval(()=>{const c=window.__c5abismo.cena();if(c.f==="olha"){window.__cenaK=.1;clearInterval(t);k(c)}},5)})'
R='js:new Promise(k=>{const t=setInterval(()=>{const c=window.__c5abismo.cena();if(c.s>12.6){window.__cenaK=.03;clearInterval(t);k(c)}},5)})'
RAPIDO=1 ESP=60 W=1280 H=720 timeout 119 node foto.mjs oabismo t/k "$P" t:2500 "js:window.__mdd.setFlag('nota5')" "$V" "$Q" t:400 F:1 "2:10.0,-2.7,12.4,12.55,-5.55,10.9" "2b:9.0,-3.6,12.4,12.75,-5.6,10.9" "zz:8,-1.55,11.9,12.4,-5.6,11"
[ -n "$1" ] || RAPIDO=1 ESP=100 W=1280 H=720 timeout 119 node foto.mjs oabismo t/k "$P" "z:8.1,-1.55,12.2,12.7,-5.7,11" "js:window.__mdd.setFlag('nota5')" "$V" "$E" t:5200 F:3 t:500 F:3b "$V" "$R" F:4 "js:window.__c5abismo.cena()"
python3 junta.py t/k.png t/k_{1,2,2b,3,3b,4}.png
