#!/bin/bash
S=/tmp/claude-0/s/744101831698/scratchpad; cd $S/pub/apps/sentenca; O=$S/p433; rm -rf $O; mkdir -p $O; U=http://127.0.0.1:5341/
roda(){ n=$1; shift; "$@" > $O/$n.log 2>&1; echo "$n saida=$?" >> $O/resumo; }
( roda tsc npx tsc --noEmit -p .; roda i18n node tools/verify_i18n.mjs; roda portoes node tools/verify_c6_portoes.mjs; roda pano node tools/verify_escrivao_pano.mjs; roda mao node tools/verify_escrivao_mao.mjs; roda serveless npm run verificar ) &
( roda denovo $S/vez.sh timeout 900 node tools/verify_c7_jogo.mjs --url $U --so denovo; roda pergunta $S/vez.sh timeout 900 node tools/verify_c7_jogo.mjs --url $U --so pergunta ) &
( roda portoesjogo $S/vez.sh timeout 900 node tools/verify_c6_portoes_jogo.mjs --url $U; roda conf $S/vez.sh timeout 900 node tools/verify_c7_jogo.mjs --url $U --so conf ) &
wait; cat $O/resumo
