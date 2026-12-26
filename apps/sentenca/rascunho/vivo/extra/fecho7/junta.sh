# junta.sh <entrada> <saida>
S=/tmp/claude-0/s/744101831698/scratchpad/fecho7; A=/home/user/dungeon-depths/apps/sentenca
cat > $S/rd_$(basename $2 .mjs).config.mjs <<C
export default { input: '$S/$1', platform: 'node', resolve: { alias: { '@src': '$A/src', three: '$A/node_modules/three/build/three.module.js' } }, transform: { define: { 'import.meta.env.DEV': 'false', 'import.meta.env.MODE': '"x"', 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '({BASE_URL:"/",DEV:false,MODE:"x"})' } }, moduleTypes: { '.css': 'empty' }, output: { file: '$S/$2', format: 'esm', codeSplitting: false } };
C
cd $A && node_modules/.bin/rolldown -c $S/rd_$(basename $2 .mjs).config.mjs 2>&1 ; sed -i 's/import\.meta\.env/globalThis.__ENV/g' $S/$2 ; true | grep -i "error\|✘\|finished" | head -5
