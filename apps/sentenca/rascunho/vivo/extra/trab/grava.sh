cd /home/user/dungeon-depths/apps/sentenca; R=rascunho/2026-12-22/escrivao; mkdir -p $R/pronto/{src/scene/rooms,tools,public/models,scripts_de_teste}
cp src/scene/{scribe,scribeRig,scribeMotion,scribePano,scribeCloth}.ts $R/pronto/src/scene/; for f in scribe scribeRig scribeMotion scribePano scribeCloth; do mv $R/pronto/src/scene/$f.ts $R/pronto/src/scene/$f.ts.txt; done
cp src/scene/rooms/semnomeCena.ts $R/pronto/src/scene/rooms/semnomeCena.ts.txt; cp src/scene/rooms/escrivaodesenho.ts $R/pronto/src/scene/rooms/escrivaodesenho.ts.txt
cp tools/{escrivao_feitura.py,escrivao_pano.glb,verify_escrivao_pano.mjs} $R/pronto/tools/; cp public/models/escrivao.glb $R/pronto/public/models/
cp /tmp/claude-0/s/744101831698/scratchpad/trab/*.mjs $R/pronto/scripts_de_teste/; rm -f $R/escrivao_feitura.py $R/escrivao_pano.glb $R/escrivao.glb; git status --short $R | head
