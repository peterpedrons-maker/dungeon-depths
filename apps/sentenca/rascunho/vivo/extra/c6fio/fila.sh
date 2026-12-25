cd /tmp/claude-0/s/744101831698/scratchpad/c6fio
timeout 500 node f.mjs $PWD/n vistacansada g1,g1frente,lamina > f1.txt 2>&1; echo fim >> f1.txt
timeout 500 node f.mjs $PWD/n vistacansada g2 > f2.txt 2>&1; echo fim >> f2.txt
