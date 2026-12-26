node prova.mjs ./d5p.mjs pc papelempe r5/p1.json '^4:' > r5/p1.log 2>&1
node prova.mjs ./d5p.mjs pc papelempe r5/p1b.json '^[56]:' > r5/p1b.log 2>&1
node varre.mjs ./b5.mjs pc papelempe r5/v_pc_a.json '^4:' > r5/v1.log 2>&1
node varre.mjs ./d5p.mjs pc papelempe r5/v_pc_d.json '^4:' > r5/v2.log 2>&1
node varre.mjs ./b5.mjs cel papelempe r5/v_cel_a.json '^4:' > r5/v3.log 2>&1
node varre.mjs ./d5p.mjs cel papelempe r5/v_cel_d.json '^4:' > r5/v4.log 2>&1
echo FIM > r5/fim
