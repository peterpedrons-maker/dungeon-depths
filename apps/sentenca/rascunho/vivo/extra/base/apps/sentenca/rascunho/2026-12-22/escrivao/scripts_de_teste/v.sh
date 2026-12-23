cd /home/user/dungeon-depths/apps/sentenca
node tools/verify_escrivao_pano.mjs --fps=${2:-60} ${1:+--cena=$1} --detalhe > /tmp/r3.txt; grep "na tela\|FALHOU\|Error" /tmp/r3.txt | cut -c1-225; grep "furado por" /tmp/r3.txt | awk '{k=$1" "$2" "$3" "$4; n[k]+=$5; if($6>m[k])m[k]=$6} END{for(k in n)print n[k],m[k],k}' | sort -rn | head -${3:-25}
