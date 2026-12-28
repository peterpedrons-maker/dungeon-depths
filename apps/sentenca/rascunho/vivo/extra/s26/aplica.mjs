import { readFileSync, writeFileSync } from 'node:fs';
const S = '/tmp/claude-0/s/744101831698/scratchpad/s26/', P = '/home/user/dungeon-depths/apps/sentenca/tools/conquistas_icones.mjs';
const f = readFileSync(S + 'faz.mjs', 'utf8'), i = f.indexOf('const b = '), j = f.indexOf('for (const [k, l] of Object.entries(V))');
const V = new Function(f.slice(i, j) + '; return V;')();
const s = readFileSync(P, 'utf8'), re = /^  curioso: \[.*\],$/m;
if ((s.match(new RegExp(re, 'gm')) || []).length !== 1) throw new Error('linha');
writeFileSync(P, s.replace(re, () => `  // S26: «não sei», sem jeito, a olhar para a pergunta (o Pedro leu a versão de olho semicerrado como «saquei»)\n  curioso: [${V.a.map((l) => `'${l}'`).join(', ')}],`));
