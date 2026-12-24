// busca: 9 frases (3 por sala), 4 coisas + dado; maximiza as respostas de quem não vê que o DADO é o dele (A') com solução única e toda frase necessária
const T = +process.argv[2] || 50, semente = +process.argv[3] || 1, PESO = process.argv[4] ?? 'livre';
let sd = semente * 7919; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const N = ['mesa', 'chave', 'giz', 'sino', 'dado'];
const B = Array.from({ length: 81 }, (_, k) => [k % 3, ((k / 3) | 0) % 3, ((k / 9) | 0) % 3, (k / 27) | 0].map((x) => x + 1));
const em = (x, l, D) => (x === 4 ? D : l[x]);
const mask = (g) => { const m = []; for (let D = 0; D < 4; D++) { const w = [0, 0, 0]; B.forEach((l, k) => { if (g(l, D)) w[(k / 27) | 0] |= 1 << (k % 27); }); m.push(...w); } return m; };
const F = [];
for (const c of [1, 2, 3]) {
  for (let a = 0; a < 5; a++) for (const conf of [0, 1]) F.push({ c, a, diz: 'fora', conf, t: mask((l, D) => em(a, l, D) !== c), s: mask((l, D) => em(a, l, D) === c) });
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
    const j = (l, D) => em(a, l, D) === em(b, l, D) && em(b, l, D) > 0;
    F.push({ c, a, b, diz: 'com', conf: 1, t: mask(j), s: null });
    for (const conf of [0, 1]) F.push({ c, a, b, diz: 'sem', conf, t: mask((l, D) => !j(l, D)), s: mask(j) });
  }
}
const pop = (x) => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
const txt = (f) => `${N[f.a]} ${f.diz}${f.b !== undefined ? ' ' + N[f.b] : ''}${f.conf && f.diz !== 'com' ? ' CONF' : ''}`;
const M0 = 0x7ffffff;
export function conta(R) { // R = 9 frases. devolve sol, livre, e a resposta
  const liv = R.map((f, i) => i).filter((i) => !R[i].conf);
  let sol = 0, livre = 0, sTruth = null;
  const and = (i, j, pula) => { const m = new Array(12).fill(M0); for (let k = 0; k < R.length; k++) { if (k === pula) continue; const g = k === i || k === j ? R[k].s : R[k].t; for (let w = 0; w < 12; w++) m[w] &= g[w]; } return m; };
  const no = (m, D) => pop(m[D * 3]) + pop(m[D * 3 + 1]) + pop(m[D * 3 + 2]);
  const total = (pula) => {
    let s = 0, lv = 0;
    const m0 = and(-1, -1, pula); for (let D = 0; D < 4; D++) s += no(m0, D);
    if (s) return [s, 0];
    for (const i of liv) { if (i === pula) continue; const m = and(i, -1, pula); for (let D = 0; D < 4; D++) s += no(m, D); s += no(m, R[i].c); }
    if (s > 1) return [s, 0];
    for (let x = 0; x < liv.length; x++) for (let y = x + 1; y < liv.length; y++) {
      const i = liv[x], j = liv[y]; if (i === pula || j === pula) continue;
      const m = and(i, j, pula); const a = no(m, R[i].c), b = no(m, R[j].c);
      s += a + b; if (a) sTruth = [i, j, m, R[i].c]; if (b) sTruth = [j, i, m, R[j].c];
      const u = [0, 1, 2].map((w) => m[3 + w] | m[6 + w] | m[9 + w]); lv += 2 * u.reduce((q, v) => q + pop(v), 0);
    }
    return [s, lv];
  };
  const [s, lv] = total(-1); const truth = sTruth;
  return { s, lv, truth, total };
}
const igual = (f, g) => f.a === g.a && f.b === g.b && (f.diz === g.diz || (f.diz !== 'fora' && g.diz !== 'fora')) && (f.diz !== 'fora' || f.c === g.c);
const PC = [1, 2, 3].map((c) => F.filter((f) => f.c === c));
const pega = (c) => PC[c][(rnd() * PC[c].length) | 0];
const ok = (R) => { for (let i = 0; i < 9; i++) for (let j = 0; j < i; j++) if (igual(R[i], R[j])) return false; return true; };
const nota = (R) => {
  if (!ok(R)) return [-1e9];
  const r = conta(R); if (!r.s) return [-500];
  let nec = 0; if (r.s === 1) for (let k = 0; k < 9; k++) if (r.total(k)[0] > 1) nec++;
  return [r.s === 1 ? nec * 30 + Math.min(r.lv, 400) : -Math.min(r.s, 300), nec, r];
};
const fim = Date.now() + T * 1000; const best = new Map();
while (Date.now() < fim) {
  let R = [0, 0, 0, 1, 1, 1, 2, 2, 2].map(pega), n = nota(R), temp = 40;
  for (let it = 0; it < 2500 && Date.now() < fim; it++, temp *= 0.998) {
    const k = (rnd() * 9) | 0, Q = R.slice(); Q[k] = pega((k / 3) | 0); if (rnd() < 0.2) { const h = (rnd() * 9) | 0; Q[h] = pega((h / 3) | 0); }
    const q = nota(Q);
    if (q[0] >= n[0] || rnd() < Math.exp((q[0] - n[0]) / temp)) { R = Q; n = q; if (n[1] === 9) { const key = R.map(txt).join('|'); best.set(key, [n[2].lv, R, n[2]]); } }
  }
}
const L = [...best.values()].sort((a, b) => b[0] - a[0]);
console.log(L.length, 'achados');
const vistos = [];
for (const [lv, R, r] of L) { if (vistos.length >= 5) break; const key = R.map(txt); if (vistos.some((v) => v.filter((x, i) => x === key[i]).length > 5)) continue; vistos.push(key);
  const [i, j, m, D] = r.truth; const w = m.slice(D * 3, D * 3 + 3); const k = w.findIndex((v) => v); const b = k * 27 + Math.log2(w[k]);
  console.log(lv, [0, 1, 2].map((c) => R.slice(c * 3, c * 3 + 3).map(txt).join(' · ')).join('  ||  '), ' => dado', txt(R[i]), 'eco', txt(R[j]), B[b].join('')); }
