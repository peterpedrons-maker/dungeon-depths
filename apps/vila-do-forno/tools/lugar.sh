#!/usr/bin/env bash
# Refaz um lugar inteiro (o roteiro com o nome dele, ou candeia.py): bash lugar.sh nogueiral raizes brejo candeia torre   · um rascunho só da vista: RAPIDO=1 bash lugar.sh brejo   (sai em $T/<lugar>.png)
cd "$(dirname "$0")"; T=${T:-$(mktemp -d)}; mkdir -p "$T"; b() { blender -b --factory-startup ${FIOS:+-t $FIOS} -P $R_ -- 2 "$1" "$T/$2.exr" "lugar=$l" $3 >"$T/$2.log" 2>&1 && python3 post.py "$T/$2.exr" 2 "$T/$2" || { tail -8 "$T/$2.log"; exit 1; }; rm -f "$T/$2.exr"; }
for l in "$@"; do case $l in torre|raizes|nogueiral) R_=$l.py;; *) R_=candeia.py;; esac
  if [ -n "$RAPIDO" ]; then b 5 "$l" "$MAIS"; continue; fi
  [ -n "$SOPECAS" ] || b 36 "$l" && python3 empacota.py "$T/$l" "$l"; b 18 "${l}_t" sem; b 8 "${l}_u" chao; n=$(grep -o 'GRUPOS [0-9]*' "$T/$l.log" | cut -d' ' -f2); for ((g=0; g<n; g++)); do b 8 "${l}_p_g$g" "g$g"; done
  python3 pecas.py "$l" "$T/$l" "$T/${l}_t" "$T/${l}_u" "$T/${l}_p"; [ "$l" = torre ] && python3 seca.py torre "$T/torre_t"; echo "PRONTO $l"
done
