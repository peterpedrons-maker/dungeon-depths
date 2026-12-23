cd /tmp/claude-0/s/744101831698/scratchpad/objetos/g4
sed -i "s/await olha(-9.5 + k \* 0.3, 0, -5.4, x, y, z)/await olha(-11.05, 0, -6.4 - k * 0.3, x, y, z)/" jogar.mjs
for s in cm p; do node contar.mjs depois $([ $s = cm ] && echo c,m || echo p) > contar_$s.txt 2>&1; done
node jogar.mjs p > jogar_p2.txt 2>&1
node info.mjs depois cm > info_depois.txt 2>&1; node info.mjs depois p >> info_depois.txt 2>&1
node fotos.mjs depois p > fp.txt 2>&1
node fotos.mjs depois c,m 1,2,B cel > fc.txt 2>&1; node fotos.mjs depois p 1,2,A cel >> fc.txt 2>&1
node fotos.mjs depois c C,G >> fc.txt 2>&1
echo pronto > fim_ok.txt
