cd /tmp/claude-0/s/744101831698/scratchpad/som/scripts
timeout 300 node faixa.mjs ../faixa2.json ../wav
timeout 560 node vivo.mjs 'a=1' nichos,portao
timeout 560 node vivo.mjs 'cap3=1&ir=vertigem' sempre
timeout 560 node vivo.mjs 'cap4=1&ir=museu' museu
timeout 560 node vivo.mjs 'cap4=1&ir=semnome' semnome
echo ACABOU
