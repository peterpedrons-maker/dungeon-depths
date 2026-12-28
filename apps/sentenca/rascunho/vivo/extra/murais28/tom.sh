# troca a cor (tom) do mural 192x120 de indice n e refotografa : tom.sh nome n fator dist
S=/tmp/claude-0/s/744101831698/scratchpad/murais28
echo "return await C.ev(([n,f])=>{const r=[];window.__mdd.three().scene.traverse(o=>{const t=o.material&&o.material.map;if(t&&t.image&&t.image.width===192&&t.image.height===120&&o.geometry.type==='PlaneGeometry')r.push(o.material);});const m=r[n];const a=m.color.getHexString();m.color.multiplyScalar(f);return a+' '+m.color.getHexString();},[$2,$3])" | curl -s --data-binary @- http://127.0.0.1:5616/
bash $S/ve.sh 5616 $1 192 120 $4 0 $2
