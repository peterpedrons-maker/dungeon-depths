import { readFileSync } from 'node:fs';
const src=readFileSync('/home/user/dungeon-depths/apps/sentenca/tools/c6_lingua.mjs','utf8').replace(/from '\.\//g,"from '/home/user/dungeon-depths/apps/sentenca/tools/").replace(/new URL\('\.\.\/src/g,"new URL('file:///home/user/dungeon-depths/apps/sentenca/src").replace(/new URL\(`\.\.\/src/g,"new URL(`file:///home/user/dungeon-depths/apps/sentenca/src").replace("pede: () => ['voce', 'escolher'] }","pede: () => ['voce','atravessar','dizer','boato','fogo','escuro','tempo','sino','ir','vir','trocar','todos','n1','n2','pequeno','grande','igual','mais','fazer','alguem','depois','eu','dentro','esperar'] }");
const f='/tmp/claude-0/s/744101831698/scratchpad/c6l.mjs';
(await import('node:fs')).writeFileSync(f,src);
const m=await import(f);
console.log(m.confere().at(-1));
