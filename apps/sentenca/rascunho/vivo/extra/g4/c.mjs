import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP, crime) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === crime;
const L = [];
for (let r = -1; r <= 12; r++) for (let q = 0; q < 4096; q++) { // 12 = o CRIME riscado
  if (r >= 0 && r < 12 && q >> r & 1) continue;
  let qG = 0, qP = 0, d = 0, v = 0, pe = 0; const cr = r === 12 ? 0 : 4; let e = cr;
  F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; });
  const ver = [], fica = [];
  F.forEach((f, i) => { if (q >> i & 1 || i === r) return; pe++; fica.push(i); const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (val(f, qG, qP, cr)) ver.push(i); });
  for (const [lado, a, b] of [['esq', e + 2, d], ['dir', e, d + 2]]) if (a === b) L.push({ r, q: F.map((_, i) => i).filter((i) => q >> i & 1), qG, qP, v: ver.length, ver, fica, lado });
}
const tipo = (s) => s.r < 0 ? 'nada' : s.r === 12 ? 'CRIME' : 'tabua';
const c = (nome, f) => { const x = L.filter(f); console.log(nome.padEnd(46), ['nada', 'tabua', 'CRIME'].map((t) => t + ' ' + x.filter((s) => tipo(s) === t).length).join('  ')); return x; };
for (let k = 0; k < 6; k++) { c(`${k} verdades`, (s) => s.v === k); c(`${k} verdades, a 6 fica`, (s) => s.v === k && s.fica.includes(6)); c(`${k} verdades, as duas GRANDES ficam`, (s) => s.v === k && s.fica.includes(6) && s.fica.includes(7)); }
for (let n = 0; n < 4; n++) c(`2 verdades, ${n} queimadas ao todo`, (s) => s.v === 2 && s.q.length === n);
const cls = (s) => `r:${s.r === 12 ? 'CRIME' : (F[s.r].lado < 0 ? 'E' : 'D') + F[s.r].tam} q:${s.q.map((i) => (F[i].lado < 0 ? 'E' : 'D') + F[i].tam).sort().join('')} ver:${[...new Set(s.ver.map((i) => F[i].w.slice(0, -1).join('')))].join('+')} ${s.lado}`;
const t = {}; for (const s of L.filter((s) => s.v === 2 && s.fica.includes(6) && s.fica.includes(7) && s.r >= 0)) t[cls(s)] = (t[cls(s)] ?? 0) + 1; console.log(t);
