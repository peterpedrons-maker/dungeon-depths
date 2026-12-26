for c in sofa nota poco parede conf denovo; do ../vez.sh timeout 1200 node film.mjs $c 5351 1 seg; done
EM='[0,-6,0]' ../vez.sh timeout 900 node tocacenas.mjs folha/d 5351 "cap4=1&ir=semnome" poses_d.json
EM='[0,-6,0]' ../vez.sh timeout 900 node tocacenas.mjs folha/a 5352 "cap4=1&ir=semnome" poses_a.json
../vez.sh timeout 900 node fins.mjs 5351 folha/d '[["conf","giz",1.0],["conf","giz",3.8],["denovo","giz",4.5]]'
../vez.sh timeout 900 node fins.mjs 5352 folha/a '[["conf","giz",1.0],["conf","giz",3.8],["denovo","giz",4.5]]'
cd /home/user/dungeon-depths/apps/sentenca
/tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 1500 node tools/verify_c7_jogo.mjs --url http://127.0.0.1:5351/ --so pergunta
/tmp/claude-0/s/744101831698/scratchpad/vez.sh timeout 1500 node tools/verify_c7_jogo.mjs --url http://127.0.0.1:5351/ --so conf
echo ACABOU
