#!/bin/bash
cd /tmp/claude-0/s/744101831698/scratchpad/c7arte; rm -f dois.fim
timeout 500 node f7.mjs d2 descida entrada,boca0,mureta,boca,t1,t1b,t3,t4,ida2,v0,v1,nD,v2,v3,v4,v5 > d2.log 2>&1
timeout 400 node f7.mjs j2 juiz s0,s1,l1,l2,l3,l4,abre,aberta,atras,larga > j2.log 2>&1
echo fim > dois.fim
