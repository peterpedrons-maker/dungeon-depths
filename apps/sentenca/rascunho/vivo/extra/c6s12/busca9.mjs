// busca: 9 frases (3 por sala), 4 coisas + dado; maximiza as respostas de quem não vê que o DADO é o dele (A') com solução única e toda frase necessária
const T = +process.argv[2] || 50, semente = +process.argv[3] || 1;
let sd = semente * 7919; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const Q0 = +process.argv[4] || 4, NF = (process.argv[5] ?? '333').split('').map(Number), PL = +process.argv[6] || 6;
const DD = Q0, NB = 3 ** Q0, W = NB / 27;
const N = ['mesa', 'chave', 'giz', 'sino', 'pano'].slice(0, Q0).concat('dado');
const B = Array.from({ length: NB }, (_, k) => Array.from({ length: Q0 }, (_, i) => (((k / 3 ** i) | 0) % 3) + 1));
const em = (x, l, D) => (x === DD ? D : l[x]);
const mask = (g) => { const m = []; for (let D = 0; D < 4; D++) { const w = new Array(W).fill(0); B.forEach((l, k) => { if (g(l, D)) w[(k / 27) | 0] |= 1 << (k % 27); }); m.push(...w); } return m; };
const F = [];
for (const c of [1, 2, 3]) {
  for (let a = 0; a <= DD; a++) for (const conf of [0, 1]) F.push({ c, a, diz: 'fora', conf, t: mask((l, D) => em(a, l, D) !== c), s: mask((l, D) => em(a, l, D) === c) });
  for (let a = 0; a <= DD; a++) for (let b = a + 1; b <= DD; b++) {
    const j = (l, D) => em(a, l, D) === em(b, l, D) && em(b, l, D) > 0;
    F.push({ c, a, b, diz: 'com', conf: 1, t: mask(j), s: null });
    for (const conf of [0, 1]) F.push({ c, a, b, diz: 'sem', conf, t: mask((l, D) => !j(l, D)), s: mask(j) });
  }
}
const pop = (x) => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
const txt = (f) => `${N[f.a]} ${f.diz}${f.b !== undefined ? ' ' + N[f.b] : ''}${f.conf && f.diz !== 'com' ? ' CONF' : ''}`;
const M0 = 0x7ffffff;
const zero = () => new Array(4 * W).fill(M0);
const no = (m, D) => { let n = 0; for (let w = D * W; w < D * W + W; w++) n += pop(m[w]); return n; };
const E = (R, i, j, pula, pred) => { const m = zero(); for (let k = 0; k < R.length; k++) { if (k === pula || (pred && !pred(R[k]))) continue; const g = k === i || k === j ? R[k].s : R[k].t; for (let w = 0; w < 4 * W; w++) m[w] &= g[w]; } return m; };
// a solução: um NÃO só, com o eco, e o dado no chão de OUTRA sala
function conta(R) {
  const liv = R.map((f, i) => i).filter((i) => !R[i].conf);
  const total = (pula) => {
    let s = 0, tr = null;
    const m0 = E(R, -1, -1, pula); for (let D = 0; D < 4; D++) s += no(m0, D);
    if (s) return [s + 1, null];
    for (const i of liv) { if (i === pula) continue; const m = E(R, i, -1, pula); for (let D = 0; D < 4; D++) { const n = no(m, D); if (n && D && D !== R[i].c) tr = [i, D, m]; s += n; if (D === 0) s += n * 9; } s += no(m, R[i].c); }
    if (s > 1) return [s, tr];
    for (let x = 0; x < liv.length; x++) for (let y = x + 1; y < liv.length; y++) { const i = liv[x], j = liv[y]; if (i === pula || j === pula) continue; const m = E(R, i, j, pula); s += no(m, R[i].c) + no(m, R[j].c); if (s > 1) return [s, tr]; }
    return [s, tr];
  };
  const [s, truth] = total(-1);
  return { s, truth, total };
}
const semD = (f) => f.a !== DD && f.b !== DD;
function pula(R) { // quem salta as frases com DADO: um ou dois NÃOs (sem ordem), a lousa
  const liv = R.map((f, i) => i).filter((i) => !R[i].conf && semD(R[i])); let n = 0;
  n += no(E(R, -1, -1, -1, semD), 0);
  for (let x = 0; x < liv.length; x++) { n += no(E(R, liv[x], -1, -1, semD), 0); for (let y = x + 1; y < liv.length; y++) n += no(E(R, liv[x], liv[y], -1, semD), 0); }
  return n;
}
function outro(R) { // quem crê num DADO que não é o dele, numa das salas
  const liv = R.map((f, i) => i).filter((i) => !R[i].conf); let n = 0;
  const u = (m) => { for (let w = 0; w < W; w++) n += pop(m[W + w] | m[2 * W + w] | m[3 * W + w]); };
  u(E(R, -1, -1)); for (let x = 0; x < liv.length; x++) { u(E(R, liv[x], -1)); for (let y = x + 1; y < liv.length; y++) u(E(R, liv[x], liv[y])); }
  return n;
}
function nenhum(R) { // o DADO não está em sala nenhuma
  const liv = R.map((f, i) => i).filter((i) => !R[i].conf); let n = no(E(R, -1, -1), 0);
  for (let x = 0; x < liv.length; x++) { n += no(E(R, liv[x], -1), 0); for (let y = x + 1; y < liv.length; y++) n += no(E(R, liv[x], liv[y]), 0); }
  return n;
}
const igual = (f, g) => f.a === g.a && f.b === g.b && (f.diz === g.diz || (f.diz !== 'fora' && g.diz !== 'fora')) && (f.diz !== 'fora' || f.c === g.c);
const PC = [1, 2, 3].map((c) => F.filter((f) => f.c === c));
const pega = (c) => PC[c][(rnd() * PC[c].length) | 0];
const NN = NF[0] + NF[1] + NF[2], CEL = NF.flatMap((n, c) => Array(n).fill(c));
const ok = (R) => { for (let i = 0; i < NN; i++) for (let j = 0; j < i; j++) if (igual(R[i], R[j])) return false; return true; };
const dita = (f, l, ds, st) => { const j2 = (x, y) => (x === DD ? ds.some((d) => d && d === l[y]) : y === DD ? ds.some((d) => d && d === l[x]) : l[x] === l[y]);
  const v = f.diz === 'fora' ? (f.a === DD ? !ds.includes(f.c) : l[f.a] !== f.c) : f.diz === 'com' ? j2(f.a, f.b) : !j2(f.a, f.b); return v !== st; };
// quem crê que o eco também é DADO: quantas, e se a certa está entre elas
function ecoTambem(R, tr) {
  const liv = R.map((f, i) => i).filter((i) => !R[i].conf); let n = 0, passa = false;
  const [i0, D0, m] = tr; const w = m.slice(D0 * W, D0 * W + W), k = w.findIndex((v) => v), b0 = k * 27 + Math.log2(w[k]);
  passa = R.every((f, k) => dita(f, B[b0], [R[i0].c, D0], k === i0));
  if (passa) return [99, true];
  for (const e of liv) { for (const D of [0, 1, 2, 3]) for (const l of B) if (R.every((f, k) => dita(f, l, [R[e].c, D], k === e))) n++;
    for (const d of liv) if (d !== e) for (const l of B) if (R.every((f, k) => dita(f, l, [R[e].c, R[d].c], k === e || k === d))) n++; }
  return [n, false];
}
const nota = (R) => {
  if (!ok(R)) return [-1e9];
  const r = conta(R); if (!r.s) return [-500];
  let nec = 0;
  if (r.s === 1 && r.truth) { for (let k = 0; k < NN; k++) if (r.total(k)[0] > 1) nec++; r.p = pula(R); r.o = outro(R); r.n = nenhum(R); const nd = R.filter((f) => !semD(f)).length, nf = R.filter((f) => f.conf && f.diz !== 'com').length; r.nd = nd; const [en, ep] = ecoTambem(R, r.truth); r.e = en; r.ep = ep; r.lv = (ep ? -40 : 40 - Math.min(en, 20) * 2) + Math.min(r.p, 40) + Math.min(r.o, 12) - r.n * 30 - Math.max(0, nd - 3) * 40; }
  return [r.s === 1 && r.truth ? nec * 30 + r.lv * PL : -Math.min(r.s, 300), nec, r];
};
const fim = Date.now() + T * 1000; const best = new Map();
while (Date.now() < fim) {
  let R = CEL.map(pega), n = nota(R), temp = 40;
  for (let it = 0; it < 2500 && Date.now() < fim; it++, temp *= 0.998) {
    const k = (rnd() * NN) | 0, Q = R.slice(); Q[k] = pega(CEL[k]); if (rnd() < 0.2) { const h = (rnd() * NN) | 0; Q[h] = pega(CEL[h]); }
    const q = nota(Q);
    if (q[0] >= n[0] || rnd() < Math.exp((q[0] - n[0]) / temp)) { R = Q; n = q; if (n[1] === NN) { const key = R.map(txt).join('|'); best.set(key, [n[2].lv, R, n[2]]); } }
  }
}
const L = [...best.values()].sort((a, b) => b[0] - a[0]);
console.log(L.length, 'achados');
const vistos = [];
for (const [lv, R, r] of L) { if (vistos.length >= 9) break; const key = R.map(txt); if (vistos.some((v) => v.filter((x, i) => x === key[i]).length > 5)) continue; vistos.push(key);
  const [i, D, m] = r.truth; const w = m.slice(D * W, D * W + W); const k = w.findIndex((v) => v); const b = k * 27 + Math.log2(w[k]);
  console.log(`eco ${r.e}${r.ep ? '!' : ''} ${r.nd}D pula ${r.p} outro ${r.o} nenhum ${r.n}`, [0, 1, 2].map((c) => R.filter((f) => f.c === c + 1).map(txt).join(' · ')).join('  ||  '), ' => eco', txt(R[i]), R[i].c, 'dado na', D, B[b].join('')); }
