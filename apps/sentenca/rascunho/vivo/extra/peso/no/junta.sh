#!/bin/bash
# junta.sh <pasta do app> <saida.mjs>
S=$(cd $(dirname $0) && pwd); A=$1; N=/home/user/dungeon-depths/apps/sentenca/node_modules
echo "export { createScene } from '@src/scene/scene';" > $S/ent.ts
cat > $S/rd.config.mjs <<C
export default { input: '$S/ent.ts', platform: 'browser', resolve: { alias: { '@src': '$A/src', three: '$N/three' }, modules: ['$N'] }, transform: { define: { 'import.meta.env.DEV': 'true', 'import.meta.env.PROD': 'false', 'import.meta.env.MODE': '"development"', 'import.meta.env.BASE_URL': '"/"', '__VERSAO__': '"x"' } }, moduleTypes: { '.css': 'empty' }, output: { file: '$S/$2', format: 'esm', codeSplitting: false } };
C
cd $S && node $N/rolldown/bin/cli.mjs -c $S/rd.config.mjs 2>&1 | grep -iE "error|unresolved|finished|✔" | head
sed -i 's#import\.meta\.env\.BASE_URL#"http://x/"#g' $S/$2
