import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP, crime) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === crime;
const L = []; let tot = 0;
for (let r = -1; r <= 12; r++) for (let q = 0; q < 4096; q++) {
  if (r >= 0 && r < 12 && q >> r & 1) continue;
  let qG = 0, qP = 0, d = 0; const cr = r === 12 ? 0 : 4; let e = cr, nE = 0, nD = 0;
  F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; });
  const ver = [], fica = [];
  F.forEach((f, i) => { if (q >> i & 1 || i === r) return; fica.push(i); const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w, nE++) : (d += w, nD++); if (val(f, qG, qP, cr)) ver.push(i); });
  for (const [lado, a, b] of [['esq', e + 2, d], ['dir', e, d + 2]]) { tot++; L.push({ bal: a === b, r, nq: qG + qP, qG, qP, ver, fica, nE, nD, lado }); }
}
// as clausulas que uma frase curta sabe dizer
const C = {
  'lei 2': (s) => s.ver.length === 2, 'a verdade fica (6)': (s) => s.fica.includes(6), 'as GRANDES ficam': (s) => s.fica.includes(6) && s.fica.includes(7),
  'tantos boatos ca como la': (s) => s.nE === s.nD, 'uma verdade em cada prato': (s) => s.ver.filter((i) => i < 6).length === 1 && s.ver.filter((i) => i > 5).length === 1,
  'uma GRANDE em cinza': (s) => s.qG === 1, 'cinco de pe': (s) => s.fica.length === 5, 'sete de pe': (s) => s.fica.length === 7,
};
for (let n = 0; n <= 5; n++) { C[`P queimadas = ${n}`] = (s) => s.qP === n; C[`queimadas = ${n}`] = (s) => s.nq === n; }
for (let n = 3; n <= 5; n++) C[`lei ${n}`] = (s) => s.ver.length === n;
const K = Object.keys(C), out = [];
const mede = (ks) => { const x = L.filter((s) => s.bal && ks.every((k) => C[k](s))); const z = x.filter((s) => s.r < 0).length; const semBal = L.filter((s) => s.r >= 0 && ks.every((k) => C[k](s))).length; return { ks: ks.join(' + '), n: x.length, sem: z, p: Math.round(tot / x.length), meio: +(semBal / x.length).toFixed(1) }; };
for (let a = 0; a < K.length; a++) for (let b = a; b < K.length; b++) for (let c = b; c < K.length; c++) { const ks = [...new Set([K[a], K[b], K[c]])]; const m = mede(ks); if (m.n && !m.sem) out.push(m); }
out.sort((x, y) => y.meio * Math.min(4000, y.p) - x.meio * Math.min(4000, x.p));
console.log('espaco', tot);
for (const m of out.slice(0, 24)) console.log(JSON.stringify(m));
console.log(JSON.stringify(mede(['lei 2', 'a verdade fica (6)'])), JSON.stringify(mede(['lei 2', 'tantos boatos ca como la'])), JSON.stringify(mede(['lei 2', 'uma verdade em cada prato'])));
