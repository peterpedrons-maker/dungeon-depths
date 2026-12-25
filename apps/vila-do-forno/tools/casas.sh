#!/usr/bin/env bash
# Refaz os interiores: bash casas.sh [heroi tome ...]   (sem nome, todos). Dois por vez; uns dois ou três minutos cada um
cd "$(dirname "$0")"; T=$(mktemp -d); export T
um() { blender -b --factory-startup -t 2 -P casas.py -- 2 36 "$T/$1.exr" "casa=$1" >"$T/$1.log" 2>&1 && python3 post.py "$T/$1.exr" 2 "$T/$1" && python3 empacota.py "$T/$1" "casa_$1" || { tail -5 "$T/$1.log"; echo "FALHOU $1"; }; rm -f "$T/$1.exr"; }
export -f um; printf '%s\n' ${@:-heroi tome ola pier forno jatoba pinho cira anselmo} | xargs -P 2 -I{} bash -c 'um {}'; rm -rf "$T"
