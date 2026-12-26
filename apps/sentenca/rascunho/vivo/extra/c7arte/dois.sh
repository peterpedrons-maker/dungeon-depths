#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte; rm -f dois.fim
timeout 500 node f7.mjs d1 descida entrada,luz,mureta,boca,t1,t1b,t2,t2b,t3,t3b,t4,t4b,t5,t6,t6b,tras,meia,v0,v1,c1,v2,v3,v4,v5 > d1.log 2>&1
timeout 300 node f7.mjs j1 juiz concha,larga,mudos,mudos2,boca,atras,cadeira,garg > j1.log 2>&1
echo fim > dois.fim
