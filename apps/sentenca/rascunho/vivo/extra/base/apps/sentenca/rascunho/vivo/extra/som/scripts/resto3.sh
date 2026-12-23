cd /tmp/claude-0/s/744101831698/scratchpad/som/scripts
while ! grep -q ACABOU2 ../resto2.log; do sleep 3; done
timeout 700 node vivo.mjs 'cap4=1&ir=semnome' semnome
echo ACABOU3
