cd /tmp/claude-0/s/744101831698/scratchpad/peso/no
node varre.mjs ./depois4.mjs pc papelempe r/pc_d4.json '^[56]:'
node varre.mjs ./depois4.mjs cel papelempe r/cel_d4.json '^[56]:'
for a in pc cel; do node varre.mjs ./depois4.mjs $a arquivo6 r/arq_${a}_d4.json 'Arquivo Alto'; done
echo TUDO3
