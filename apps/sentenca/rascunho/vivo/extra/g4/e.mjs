import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP, c) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === c;
// o dado CRAVADO nao pesa: a balanca tem de ficar igual sozinha
const L = []; const R = [[]]; for (let a = 0; a <= 12; a++) { R.push([a]); for (let b = a + 1; b <= 12; b++) R.push([a, b]); }
let esp = [0, 0, 0];
for (const r of R) for (let q = 0; q < 4096; q++) {
  if (r.some((i) => i < 12 && q >> i & 1)) continue; esp[r.length]++;
  const cr = r.includes(12) ? 0 : 4; let qG = 0, qP = 0, e = cr, d = 0; const ver = [], fica = [];
  F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; });
  F.forEach((f, i) => { if (q >> i & 1 || r.includes(i)) return; fica.push(i); const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (val(f, qG, qP, cr)) ver.push(i); });
  if (e === d) L.push({ r, q: F.map((_, i) => i).filter((i) => q >> i & 1), qG, qP, ver, fica, crime: r.includes(12) });
}
console.log('espaco 0/1/2 riscadas', esp);
const show = (n, f) => { const x = [0, 1, 2].map((k) => L.filter((s) => s.r.length === k && f(s))); console.log(n.padEnd(40), x.map((y) => y.length + ' (' + y.filter((s) => s.crime).length + ' com CRIME)').join(' | ')); return x; };
for (let v = 0; v < 6; v++) show(`${v} verdades`, (s) => s.ver.length === v);
for (let g = 0; g <= 2; g++) for (let p = 0; p <= 10; p++) { const x = L.filter((s) => s.ver.length === 2 && s.qG === g && s.qP === p); if (x.length) show(`2 verdades, queimar ${g}G ${p}P`, (s) => s.ver.length === 2 && s.qG === g && s.qP === p); }
const cl = {}; for (const s of L.filter((s) => s.ver.length === 2 && s.r.length === 1)) { const k = `r=${s.r[0] === 12 ? 'CRIME' : (F[s.r[0]].lado < 0 ? 'E' : 'D') + F[s.r[0]].tam} q=${s.qG}G${s.qP}P (E${s.q.filter((i) => i < 6).length}) ver=${[...new Set(s.ver.map((i) => F[i].w.slice(0, -1).join('')))].join('+')}`; cl[k] = (cl[k] ?? 0) + 1; } console.log(cl);
