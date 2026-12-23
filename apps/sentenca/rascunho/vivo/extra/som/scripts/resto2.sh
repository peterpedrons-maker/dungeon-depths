cd /tmp/claude-0/s/744101831698/scratchpad/som/scripts
while ! grep -q ACABOU ../resto.log; do sleep 3; done
timeout 300 node faixa.mjs ../faixa3.json ../wav
timeout 700 node vivo.mjs 'a=1' nichos,portao
timeout 700 node vivo.mjs 'cap4=1&ir=museu' museu
echo ACABOU2
