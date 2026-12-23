cd /tmp/claude-0/s/744101831698/scratchpad/objetos/g4
timeout 300 node jogar.mjs p > jogar_p2.txt 2>&1
timeout 200 node info.mjs depois cm > info_depois.txt 2>&1; timeout 200 node info.mjs depois p >> info_depois.txt 2>&1
timeout 500 node fotos.mjs depois p > fp.txt 2>&1
timeout 300 node fotos.mjs depois c,m 1,2,B cel > fc.txt 2>&1; timeout 300 node fotos.mjs depois p 1,2,A cel >> fc.txt 2>&1
echo pronto > fim_ok.txt
