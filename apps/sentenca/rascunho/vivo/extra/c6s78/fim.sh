cd /tmp/claude-0/s/744101831698/scratchpad/c6s78
while ! grep -q FIM col.log; do sleep 3; done
./roda.sh w1 w1.js 'cap6=1&ir=letramiuda'
cd ../c6s56; timeout 300 node sem.mjs 'cap=1' ; timeout 300 node sem.mjs 'ir=pedramolhada'
echo ACABOU
