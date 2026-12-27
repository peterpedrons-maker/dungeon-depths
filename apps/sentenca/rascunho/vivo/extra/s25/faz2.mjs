import { readFileSync, writeFileSync } from 'node:fs';
import { OP } from './op2.js';
const D = '/home/user/dungeon-depths/apps/sentenca';
let s = readFileSync(D + '/tools/conquistas_icones.mjs', 'utf8');
s = s.replace("join(dirname(fileURLToPath(import.meta.url)), '..')", `'${D}'`).replace('const ICONES = {', 'const ICONES = {' + OP);
s = s.slice(0, s.indexOf('const t0 = Date.now()')) + `
for (const id of ['e1','e2']) { const a = new Arte(); a.cada(() => TINTA); ICONES[id](a); moldura(a); const b = apagada(a);
writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/S25_'+id+'.png', png(256,256,amplia(a.c,G,G,4))); writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/S25_'+id+'_apagada.png', png(256,256,amplia(b.c,G,G,4))); }`;
writeFileSync(new URL('./gera2.mjs', import.meta.url), s);
await import('./gera2.mjs');
