cd /home/user/dungeon-depths/apps/sentenca
timeout 1200 node tools/verify_c6_jogo.mjs --sala bocafechada --fotos /tmp/claude-0/s/744101831698/scratchpad/c6s12/f > /tmp/claude-0/s/744101831698/scratchpad/c6s12/j3.txt 2>&1
timeout 600 node tools/verify_c6_jogo.mjs --sala amaisnova --fotos /tmp/claude-0/s/744101831698/scratchpad/c6s12/f > /tmp/claude-0/s/744101831698/scratchpad/c6s12/j4.txt 2>&1
timeout 900 node tools/verify_c6_maos.mjs > /tmp/claude-0/s/744101831698/scratchpad/c6s12/maos.txt 2>&1
npm run verificar > /tmp/claude-0/s/744101831698/scratchpad/c6s12/verificar.txt 2>&1
npx vite build --outDir /tmp/claude-0/s/744101831698/scratchpad/c6s12/dist --emptyOutDir > /tmp/claude-0/s/744101831698/scratchpad/c6s12/build.txt 2>&1; echo "build $?" > /tmp/claude-0/s/744101831698/scratchpad/c6s12/fila3.txt
