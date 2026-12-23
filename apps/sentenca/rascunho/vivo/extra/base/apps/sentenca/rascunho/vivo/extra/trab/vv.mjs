// ida e volta por vértice da malha final e por ponto do pano, com a pose viva
import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/');
const SIT = { sit: 1, hold: 1, rest: 1, holdAt: [-.17, 1.12, .4], restAt: [.17, 1.12, .4], banco: [.42, .33] };
export const POSES = { parado: {}, sentado: SIT, estende: { ...SIT, holdAt: [-.2, 1.22, .7], palma: 1, open: .25 }, olha: { ...SIT, holdAt: [-0.14, 1.24, 0.5], restAt: [0.05, 1.5, 0.52], palma: 1, headPitch: 0.42, headYaw: -0.12 },
 mesa: { lean: 1, rest: 1, press: .2, ledgeY: .75, write: 1, writeAt: [-.08, .86, .62], headPitch: .25 }, escreve: { lean: .08, write: 1, writeAt: [-.1, 1.5, .42], headPitch: .1 },
 poco: { lean: 1.05, rest: 1, press: .11, headPitch: .4 }, poco_dado: { lean: 1.05, rest: 1, press: .11, headPitch: .4, hold: 1, holdAt: [-.5, 1.4, 1.25], grip: 1 }, lousa: { lean: .35, reach: 1, headPitch: .2 } };
const quais = (process.argv[2] ?? Object.keys(POSES).join()).split(','), F = +(process.argv[3] ?? 60);
for (const q of quais) { const sc = m.makeScribeRig(); await sc.ready; sc.group.scale.setScalar(.92); const p = sc.tecido(); const P0 = POSES[q]; const s = P0.sit ? 1 : 0; let a = null, d0 = null, r = null; const N = p.pos.array.length;
  const fA = p.folhas.map((f) => ({ a: null, d: null, r: new Float64Array(f.x.length / 3) }));
  const passo = (X, o) => { if (o.a) { const d = new Float64Array(X.length); for (let i = 0; i < d.length; i++) d[i] = X[i] - o.a[i]; if (o.d) for (let i = 0; i < d.length; i += 3) { const e = d[i] * o.d[i] + d[i + 1] * o.d[i + 1] + d[i + 2] * o.d[i + 2]; if (e < 0) o.r[i / 3] += Math.min(Math.hypot(d[i], d[i + 1], d[i + 2]), Math.hypot(o.d[i], o.d[i + 1], o.d[i + 2])); } o.d = d; } o.a = Float64Array.from(X); };
  const V = { a: null, d: null, r: new Float64Array(N / 3) };
  for (let i = 1; i <= 6 * F; i++) { const t = i / F; const u = Math.min(1, t / 1.5), w = u * u * (3 - 2 * u); const P = { ...P0 }; if (s) { P.sit = w; { const w1 = Math.min(1, u * 1.25), z1 = -.67 * w1 * w1 * (3 - 2 * w1); P.banco = [.42, -.34 - z1]; sc.group.position.set(0, (.42 - .78 * .92) * w, z1); }; } sc.group.updateMatrixWorld(true); sc.animate(1 / F, t, P); if (t > 3) { passo(p.pos.array, V); p.folhas.forEach((f, k) => passo(f.x, fA[k])); } }
  const top = (r, n = 6) => [...r.keys()].sort((x, y) => r[y] - r[x]).slice(0, n); const mm = (v) => (v * 1000 / 3).toFixed(1);
  const casa = new Map(); p.casas.forEach((H, k) => { for (const v of H.v) casa.set(v, k); });
  const ms = p.casas.map((H, k) => { let c = 0, x = 0; for (const v of H.v) { if (V.r[v] / 3 > .02) c++; x = Math.max(x, V.r[v]); } return `${k}${'ABDEC'[p.folhas.indexOf(H.folha)] ?? '?'}:${c}/${mm(x)}`; });
  console.log(q, F, 'malha (n>20mm/s / pior mm/s):', ms.join(' ')); 
  console.log('   pontos:', p.folhas.map((f, k) => 'AB01C'[k] + ' ' + top(fA[k].r, 4).map((i) => `${Math.floor(i / f.N)},${i % f.N}=${mm(fA[k].r[i])}`).join(' ')).join(' | ')); }
