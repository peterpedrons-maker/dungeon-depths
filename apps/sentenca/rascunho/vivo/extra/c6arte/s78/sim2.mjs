// a física de engine/die.ts (stepDie, collideBox) e o clampDie da s7, com as caixas tiradas do jogo: milhares de lançamentos para a parte de cima do quadro
import { readFileSync } from 'node:fs';
const B = JSON.parse(readFileSync(new URL('./caixas_nova.json', import.meta.url)));
const V = B.filter((c) => c[1] > 4.2 && c[2] > -5.6 && c[5] < 0.01 && c[3] < -6 && c[0] > -7.8);
const PH = { 1: [11, 0.14, 14, 0.9, 0.5], 2: [6.5, 0.1, 30, 0.12, 7], 3: [8.5, 0.12, 16, 0.5, 2.5], 4: [10, 0.1, 14, 0.35, 3], 5: [8, 0.1, 22, 0.12, 6], 6: [15, 0.03, 6, 0.35, 4] };
const R = 0.22, [X0, X1, Z0, Z1, H] = [-7.75, 7.75, -18, 0, 6.5];
let q = 12345; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const cl = (v, a, b) => Math.min(b, Math.max(a, v));
function voa(p, v, f, C, dt) {
  const [, , g, e, fr] = PH[f]; let t = 0, rest = 0, dentro = false;
  while (t < 40) {
    t += dt; v[1] -= g * dt; for (let k = 0; k < 3; k++) p[k] += v[k] * dt; let gr = false;
    if (p[1] < R) { p[1] = R; if (v[1] < 0) v[1] = -e * v[1]; gr = true; }
    const bb = (a, x, s) => { p[a] = x; if (s * v[a] < 0) v[a] = -v[a] * e; };
    if (p[1] > H - R) bb(1, H - R, -1); if (p[0] < X0 + R) bb(0, X0 + R, 1); else if (p[0] > X1 - R) bb(0, X1 - R, -1); if (p[2] < Z0 + R) bb(2, Z0 + R, 1); else if (p[2] > Z1 - R) bb(2, Z1 - R, -1);
    for (const c of C) {
      const n = [0, 1, 2].map((k) => p[k] - cl(p[k], c[k], c[k + 3])); const d2 = n[0] ** 2 + n[1] ** 2 + n[2] ** 2; if (d2 >= R * R) continue;
      let pen; if (d2 > 1e-10) { const d = Math.sqrt(d2); for (let k = 0; k < 3; k++) n[k] /= d; pen = R - d; } else { const o = [0, 1, 2].flatMap((k) => [[p[k] - c[k], k, -1], [c[k + 3] - p[k], k, 1]]).sort((a, b) => a[0] - b[0])[0]; n.fill(0); n[o[1]] = o[2]; pen = o[0] + R; }
      for (let k = 0; k < 3; k++) p[k] += n[k] * pen; const vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; if (vn < 0) for (let k = 0; k < 3; k++) v[k] -= (1 + e) * vn * n[k]; if (n[1] > 0.7) gr = true;
    }
    if (V.some((c) => [0, 1, 2].every((k) => p[k] > c[k] && p[k] < c[k + 3]))) dentro = true;
    if (gr) { const k = Math.exp(-fr * dt); v[0] *= k; v[2] *= k; if (Math.abs(v[1]) < 0.6) v[1] = 0; }
    rest = gr && Math.hypot(...v) < 0.45 ? rest + dt : 0; if (rest > 0.2) return { t, p, dentro, parou: true };
  }
  return { t, p, dentro, parou: false };
}
for (const [nome, C] of [['sem', B.filter((c) => !V.includes(c))], ['com', B]]) {
  q = 777; const s = { n: 0, dentro: 0, alto: 0, naCasa: 0, nunca: 0, lento: 0 }; const onde = {};
  for (let k = 0; k < +(process.argv[2] || 30000); k++) {
    const f = 1 + Math.floor(r() * 6); const a = [-5.7 + r() * 9, 1.4, -8 + r() * 7.6]; const m = [-7.4 + r() * 1.2, 4.1 + r() * 2.4, -5.4 + r() * 5.3];
    const d = [0, 1, 2].map((i) => m[i] - a[i]); const L = Math.hypot(...d); const [sp, up] = PH[f]; const v = d.map((x, i) => (x / L + (i === 1 ? up : 0)) * sp);
    const z = voa([...a], v, f, C, 1 / 60); s.n++; if (z.dentro) s.dentro++; if (!z.parou) s.nunca++; if (z.t > 12) s.lento++; if (z.p[1] > 1.3) { s.alto++; const w = z.p.map((x) => x.toFixed(1)).slice(0, 2).join('/'); onde[w] = (onde[w] ?? 0) + 1; } if (z.p[1] > 5) s.naCasa++;
  }
  console.log(nome, JSON.stringify(s), 'parados no alto em (x/y):', JSON.stringify(onde));
}
