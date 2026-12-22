cd /tmp/claude-0/s/744101831698/scratchpad/objetos/g4; F=$1
export ${2:-X=1}
node info.mjs $F cm > info_$F.txt 2>&1; node info.mjs $F p >> info_$F.txt 2>&1
node contar.mjs $F c,m > contar_$F.txt 2>&1; node contar.mjs $F p >> contar_$F.txt 2>&1
node fotos.mjs $F c,m > fotos_$F.txt 2>&1; node fotos.mjs $F p >> fotos_$F.txt 2>&1
node fotos.mjs $F c,m 1,2,B cel >> fotos_$F.txt 2>&1; node fotos.mjs $F p 1,2,A cel >> fotos_$F.txt 2>&1
echo pronto >> fotos_$F.txt
