cd /home/user/dungeon-depths/apps/sentenca
S=/tmp/claude-0/s/744101831698/scratchpad/c6arte/s78
r() { n=$1; shift; timeout 1500 "$@" > $S/t_$n.log 2>&1; echo "saida $?" >> $S/t_$n.log; }
r tsc npx tsc --noEmit -p .
r letra node tools/verify_c6_letramiuda.mjs
r fundo node tools/verify_c6_fundo.mjs
r corr node tools/verify_c6_corrente.mjs
r retr node tools/verify_c6_retrato.mjs
r i18n node tools/verify_i18n.mjs
r build npx vite build --outDir $S/build --emptyOutDir
r jletra node tools/verify_c6_jogo.mjs --sala letramiuda
r jfundo node tools/verify_c6_jogo.mjs --sala fundo
r jcorr node tools/verify_c6_jogo.mjs --sala corrente
r c101 node tools/verify_colisao.mjs --cap6 --sala 101
r c102 node tools/verify_colisao.mjs --cap6 --sala 102
echo fim > $S/t_fim.log
