cd /tmp/claude-0/s/744101831698/scratchpad/s6arte
timeout 170 node foto.mjs f chega,cena > f.log 2>&1
timeout 170 node foto.mjs fc chega,entrada,leste,cena cel > fc.log 2>&1
timeout 120 node foto.mjs fv w:6/-4/0/14/1.4/-4:v5,w:9.9/-3.6/0/14/1.2/1:v1,w:10.4/2/0/9.6/1.6/7:v3,w:10.4/7/0/9.9/1.6/-6:v7 > fv.log 2>&1
