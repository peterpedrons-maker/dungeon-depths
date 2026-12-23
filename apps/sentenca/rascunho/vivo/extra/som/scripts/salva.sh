#!/usr/bin/env bash
# copia o que é do som para o rascunho (código como .ts.txt); cada arquivo de sala vai também como diff
cd /home/user/dungeon-depths/apps/sentenca
D=/home/user/dungeon-depths/apps/sentenca/rascunho/2026-12-22/som; mkdir -p $D/codigo $D/diffs $D/audio $D/docs
for f in src/scene/musicEscrivao.ts src/scene/audio.ts src/scene/audioCap4.ts src/scene/audioRender.ts src/scene/sonsCap1.ts src/scene/trilha.ts src/scene/engine/ambience.ts; do [ -f $f ] && cp $f $D/codigo/$(basename $f).txt; done
[ -d public/audio/inst/harpsichord ] && cp -r public/audio/inst/harpsichord public/audio/inst/manifest.json $D/audio/
for f in museu c4_balde; do [ -f public/audio/sfx/$f.mp3 ] && cp public/audio/sfx/$f.mp3 $D/audio/; done
cp public/audio/CREDITS.txt tools/build_audio.py tools/fetch_audio.sh $D/audio/
for f in docs/som_escrivao.md docs/cap4/som.md; do [ -f $f ] && cp $f $D/docs/; done
for f in src/scene/audio.ts src/scene/audioCap4.ts src/scene/audioRender.ts src/scene/types.ts src/scene/trilha.ts src/scene/firegrid.ts src/scene/engine/{ambience,roomctx,opening,debug}.ts src/scene/rooms/{respiro1,respiro3,biblioteca,bibGiz,bibMuseu,c2cestos,c3varanda,c3sempreembaixo,semnomeCena,c4conta,c4obraparada,chamaCurta,c4entulho,ponte,c2fiopesado}.ts src/scene/pesoGangorra.ts src/ui/Menus.tsx public/sw.js public/audio/CREDITS.txt tools/build_audio.py tools/fetch_audio.sh public/sw.js DESIGN.md; do
  :; git diff -- $f > /tmp/_d; [ -s /tmp/_d ] && cp /tmp/_d $D/diffs/$(basename $f).diff; done; rm -f /tmp/_d
ls -R $D | wc -l
