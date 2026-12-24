cd /home/user/dungeon-depths/apps/sentenca
r() { echo "== $*"; "$@" 2>&1 | tail -${N:-4}; echo "saida ${PIPESTATUS[0]}"; }
r npx tsc --noEmit -p .
r node tools/verify_i18n.mjs
r node tools/verify_c5_quasesemsom.mjs
r node tools/verify_c5_cincolinhas.mjs
r node tools/verify_c5_gema4.mjs
r node tools/verify_fogo_corre.mjs
N=60 r node tools/verify_c5_jogo.mjs --sala cincolinhas
N=60 r node tools/verify_c5_gema4_jogo.mjs --url http://127.0.0.1:5321/
N=12 r node tools/verify_colisao.mjs --cap5 --sala 94 --detalhe --url http://127.0.0.1:5321
N=12 r node tools/verify_colisao.mjs --cap5 --sala 20 --detalhe --url http://127.0.0.1:5321
r npx vite build --outDir /tmp/claude-0/s/744101831698/scratchpad/arte1516/dist --emptyOutDir
rm -rf /tmp/claude-0/s/744101831698/scratchpad/arte1516/dist
echo FIM
