#!/bin/bash
# junta.sh <raiz do app> <saida.mjs>
S=/tmp/claude-0/s/744101831698/scratchpad/filme5; A=/home/user/dungeon-depths/apps/sentenca
cat > $S/rd.config.mjs <<C
export default { input: '$S/entrada.ts', platform: 'node', resolve: { alias: { '@src': '$1/src' } }, transform: { define: { 'import.meta.env.DEV': 'false', 'import.meta.env.MODE': '"x"', 'import.meta.env.BASE_URL': '"/"' } }, output: { file: '$2', format: 'esm', codeSplitting: false } };
C
cd $A && node_modules/.bin/rolldown -c $S/rd.config.mjs 2>&1 | tail -${3:-3}
