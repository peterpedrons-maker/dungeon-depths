import { readFileSync } from 'node:fs';
import { verdade } from './a.mjs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases;
const lista = [];
const R = [[]]; for (let a = 0; a < 12; a++) { R.push([a]); for (let b = a + 1; b < 12; b++) R.push([a, b]); }
for (const r of R) for (let q = 0; q < 4096; q++) {
  if (r.some((i) => q >> i & 1)) continue;
  let qG = 0, qP = 0, e = 4, d = 0, v = 0, pe = 0;
  F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; });
  F.forEach((f, i) => { if (q >> i & 1 || r.includes(i)) return; pe++; const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (verdade(f, qG, qP)) v++; });
  lista.push({ r: r.length, rr: r.join(), q, nq: qG + qP, e, d, v, pe, seis: !(q >> 6 & 1) && !r.includes(6) });
}
const c = (nome, f) => console.log(nome.padEnd(44), 'riscadas 0/1/2:', [0, 1, 2].map((n) => lista.filter((s) => s.r === n && f(s)).length).join(' / '));
const bd = (s) => Math.abs(s.e - s.d) === 2, b0 = (s) => s.e === s.d;
c('com dado, todas verdade', (s) => bd(s) && s.v === s.pe && s.pe);
c('com dado, todas mentira', (s) => bd(s) && s.v === 0 && s.pe);
c('sem dado, todas verdade', (s) => b0(s) && s.v === s.pe && s.pe);
for (const k of [0, 1, 2, 3, 4, 5, 6]) { c(`sem dado, ${k} verdades`, (s) => b0(s) && s.v === k); c(`com dado, ${k} verdades`, (s) => bd(s) && s.v === k); }
c('sem dado, nada queimado', (s) => b0(s) && !s.nq); c('com dado, nada queimado', (s) => bd(s) && !s.nq);
c('com dado, nada queimado, 1 verdade', (s) => bd(s) && !s.nq && s.v === 1);
for (let pe = 0; pe <= 12; pe++) c(`com dado, 2 verdades, ${pe} de pe`, (s) => bd(s) && s.v === 2 && s.pe === pe);
for (const s of lista.filter((s) => (bd(s) || b0(s)) && s.v === s.pe && s.pe)) console.log(JSON.stringify(s), F.map((_, i) => i).filter((i) => !(s.q >> i & 1) && !s.rr.split(',').map(String).includes('' + i)).join());
