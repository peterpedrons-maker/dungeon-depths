import { readFileSync, writeFileSync } from 'node:fs';
const S = '/tmp/claude-0/s/744101831698/scratchpad/s26/', P = '/home/user/dungeon-depths/apps/sentenca/tools/conquistas_icones.mjs';
const f = readFileSync(S + 'faz.mjs', 'utf8'), i = f.indexOf('const b = '), j = f.indexOf('for (const [k, l] of Object.entries(V))');
const V = new Function(f.slice(i, j) + '; return V;')();
const cor = f.match(/\.replace\("(q: '#a87038' \})", "([^"]*)"\)/);
let s = readFileSync(P, 'utf8'); const re = /^  curioso: \[.*\],$/m, rc = /^  \/\/ S26: «não sei».*$/m;
if (!cor || !re.test(s) || !rc.test(s) || s.split(cor[1]).length !== 2) throw new Error('trecho');
s = s.replace(re, () => `  curioso: [${V.b.map((l) => `'${l}'`).join(', ')}],`).replace(rc, () => '  // S26: «não sei», encolhido, os olhos a fugir da pergunta e uma gota de suor (escolha do Pedro, 28/12)').replace(cor[1], () => cor[2]);
writeFileSync(P, s);
