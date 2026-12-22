import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
// reaproveita o comeco do salas3.mjs
let src = readFileSync('/tmp/claude-0/s/744101831698/scratchpad/som/scripts/salas3.mjs', 'utf8'); src = src.slice(0, src.indexOf('const P = {'));
src += `
const pula = async (ms = 210000) => { const n0 = await ev(() => window.__mdd.audio().logN); await ev((m) => (window.__pula += m), ms); await w(4000); return ev((n) => { const a = window.__mdd.audio(); return a.log.slice(-Math.min(50, a.logN - n)).join(' '); }, n0); };
const c4 = () => ev(() => { const a = window.__mdd.audio().amb; return JSON.stringify([a.c4, a.calm]); });
let i = ix('Céu Pequeno'); await ev((i) => window.__mdd.goto(i), i); await w(2500);
for (const [q, x, z] of [['norte', 0.3, -25.4], ['sul', -1.4, -1.6], ['embaixo do pano', -1.8, -19.3]]) { await ev(([i, x, z]) => window.__mdd.placeIn(i, x, z, 0, 0), [i, x, z]); await w(14000); console.log(q, await c4(), '| raros', await pula(), '| de novo', await pula()); }
i = ix('Quatro Linhas'); await ev((i) => window.__mdd.goto(i), i); await w(2500);
const tiras = (s) => (s.match(/swap[12]/g) ?? []).length;
await ev(([i]) => window.__mdd.placeIn(i, -4, -18, 0, 0), [i]); await w(9000); console.log('s17 antes de resolver: tiras', tiras(await pula()), await c4());
await ev((i) => window.__mdd.skipRoom(i), i); await w(9000); console.log('s17 resolvida, altar por abrir', await ev(() => JSON.stringify(window.__porta4().altar)), 'tiras', tiras(await pula()), tiras(await pula()), await c4());
console.log('ERROS', er.length, er.slice(0, 5)); await b.close(); process.exit(0);
`;
await import('data:text/javascript,' + encodeURIComponent(src));
