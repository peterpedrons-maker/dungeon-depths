// a pinça do giz: o eixo do giz encostado à polpa do indicador e à dobra da mão; o polegar procura o outro lado. Coordenadas da mão (a a partir do pulso, e, g)
const G = Math.PI / 180, add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rot = (v, n, t) => { const c = Math.cos(t), s = Math.sin(t), x = cr(n, v), d = dot(n, v) * (1 - c); return v.map((q, i) => q * c + x[i] * s + n[i] * d); };
const D = [[0.113, 0.0345, [0.045, 0.028, 0.022], 0.008], [0.12, 0.0115, [0.05, 0.032, 0.024], 0.0082]];
const dedo = (i, q) => { let [a, g, l] = D[i]; let p = [a, -0.003, g], t = 0; const s = q[3] * G; const J = [p]; let dir; for (let j = 0; j < 3; j++) { t += q[j] * G; dir = [Math.cos(t) * Math.cos(s), Math.sin(t), Math.cos(t) * Math.sin(s)]; p = add(p, dir, l[j]); J.push(p); } const pad = [-Math.sin(t) * Math.cos(s), Math.cos(t), -Math.sin(t) * Math.sin(s)]; return { J, dir, pad }; };
const dir0 = nrm([0.7, 0.26, 0.66]); let w0 = [-0.3, 0.42, -0.85]; w0 = nrm(add(w0, dir0, -dot(w0, dir0)));
const pol = (q) => { const gi = (v) => rot(rot(v, [-1, 0, 0], q[0] * G), [0, -1, 0], q[1] * G); let p = [0.03, 0.008, 0.024], t = 0; const J = [p]; let v; const l = [0.044, 0.035, 0.029]; for (let j = 0; j < 3; j++) { t += j ? q[1 + j] * G : 0; v = gi(add(dir0.map((x) => x * Math.cos(t)), w0, Math.sin(t))); p = add(p, v, l[j]); J.push(p); } const pad = gi(add(w0.map((x) => x * Math.cos(t)), dir0, -Math.sin(t))); return { J, dir: v, pad }; };
const RC = 0.009; let best = [1e9];
for (const i1 of [38, 44, 50, 56]) for (const i2 of [30, 38, 46]) for (const i3 of [8, 14]) {
  const I = dedo(0, [i1, i2, i3, 1]); const mI = add(I.J[2], I.dir, 0.013); const C = add(mI, I.pad, 0.008 + RC); const web = [0.098, 0.008, 0.052]; const ax = nrm(add(C, web, -1));
  for (let o = 20; o <= 75; o += 5) for (let ab = -14; ab <= 14; ab += 4) for (let f1 = 0; f1 <= 45; f1 += 5) for (let f2 = 0; f2 <= 50; f2 += 5) {
    const P = pol([o, ab, f1, f2]); const m = add(P.J[2], P.dir, 0.016); const d = add(m, C, -1); const al = dot(d, ax); const perp = add(d, ax, -al); const dist = Math.hypot(...perp);
    // (à distância certa, do outro lado do indicador, a polpa virada para o giz)
    const op = dot(nrm(perp), I.pad), po = dot(P.pad, nrm(perp).map((x) => -x));
    const c = 4e4 * (dist - 0.0105 - RC) ** 2 + 900 * (al + 0.004) ** 2 + 0.5 * (1 - op) + 0.6 * (1 - po) + 0.00004 * ((i1 - 46) ** 2 + (f1 - 15) ** 2 + (f2 - 25) ** 2);
    if (c < best[0]) best = [c, { i: [i1, i2, i3, 1], p: [o, ab, f1, f2], C: C.map((x) => +x.toFixed(4)), ax: ax.map((x) => +x.toFixed(3)), dist, al, op, po }];
  }
}
// o médio: por baixo, o lado dele encostado
const B = best[1]; let bm = [1e9]; for (let a = 40; a < 80; a += 2) for (let b = 30; b < 80; b += 3) for (let c = 10; c < 40; c += 5) for (const s of [0, 3, 6]) { const m = dedo(1, [a, b, c, s]); const q = add(m.J[2], m.dir, 0.014); const d = add(q, B.C, -1); const al = dot(d, B.ax); const di = Math.hypot(...add(d, B.ax, -al)); const k = 4e4 * (di - 0.0082 - RC) ** 2 + 300 * (al - 0.004) ** 2 + 0.0002 * ((c - 20) ** 2); if (k < bm[0]) bm = [k, [a, b, c, s], di, al]; }
console.log(JSON.stringify(best), JSON.stringify(bm));
