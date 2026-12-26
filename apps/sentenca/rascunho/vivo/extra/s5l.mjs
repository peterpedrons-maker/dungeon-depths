import { readFileSync, writeFileSync } from 'node:fs';
let src=readFileSync('/home/user/dungeon-depths/apps/sentenca/tools/c6_lingua.mjs','utf8').replace(/from '\.\//g,"from '/home/user/dungeon-depths/apps/sentenca/tools/").replace(/new URL\('\.\.\/src/g,"new URL('file:///home/user/dungeon-depths/apps/sentenca/src").replace(/new URL\(`\.\.\/src/g,"new URL(`file:///home/user/dungeon-depths/apps/sentenca/src");
src=src.replace(/(\{ sala: 's6 Corrente de Ar'.*pede: )\(S\) => .*( \},)/,"$1() => ['escrivao','escrever','agente','alguem','vir','ir','depois','mem','voce','n1','n2','n3','n4','n5','eu','ele','todos','sentenca','ninguem','dar','pegar','giz','ler','esperar','ficar','conf','mais','luz','frio']$2");
writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/c6l5.mjs',src);
const m=await import('/tmp/claude-0/s/744101831698/scratchpad/c6l5.mjs');
console.log(m.confere().find(s=>s.sala.startsWith('s6')));
