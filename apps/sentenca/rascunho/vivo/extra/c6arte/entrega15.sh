cd /tmp/claude-0/s/744101831698/scratchpad/c6arte
VW=1920 VH=1080 timeout 1500 node f11x.mjs s15/entrega/pc vintepassos entrada,cima,porta,lance1,lance2,alto,arco1,longe,aceso,guarda,chao > s15/w/e1.log 2>&1
VW=1920 VH=1080 timeout 1500 node f11x.mjs s15/entrega/pc vintepassos f1,f2,f3,claro,deCima,corredor,fecho,altar > s15/w/e2.log 2>&1
TOQUE=1 VW=844 VH=390 timeout 1500 node f11x.mjs s15/entrega/cel vintepassos entrada,cima,l22,lance2,alto,chao,f1,f2,f3,claro,deCima,corredor > s15/w/e3.log 2>&1
echo fim > s15/w/e_fim
