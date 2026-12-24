# ab.sh prefixo base  → s4 e varanda, acesos (e apagada a s4)
cd /tmp/claude-0/s/744101831698/scratchpad/arte1314; export BASE=$2
F="js:import('/src/scene/rooms/c5abismo.ts').then(m=>{Object.defineProperty(m.FOGOS_S12,'on',{get:()=>[true,true,true,true],set(){}});return 1})"
b(){ python3 - "$@" <<'P'
import sys
n,dy,dz,x,z,ax,ay,az=sys.argv[1],*map(float,sys.argv[2:])
print(f"{n}:{x},{z-dz},{ax},{ay-dy},{az-dz}")
P
}
RAPIDO=1 W=1280 H=720 ESP=2500 timeout 100 node foto.mjs abeira t/$1b t:4000 $(b ap $PY $PZ 3.4 -26.75 -8.5 11 -5) "$F" t:2500 $(b ac $PY $PZ 3.4 -26.75 -8.5 11 -5) 2>&1 | tail -3 | cut -c1-200
RAPIDO=1 W=1280 H=720 ESP=2500 timeout 100 node foto.mjs ferrugem t/$1v "$F" t:3500 ac:10.95,-1.0,19.5,-8.5,12 2>&1 | tail -2 | cut -c1-200
