import { chega } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';
const S = lerSala6('c6fundo');
const lam = S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]));
const corpo = [S.corpo[0], S.corpo[2], S.corpo[3], S.corpo[5]];
const ELA = [[-7.35, -2.5], [-7.95, -3.15], [-6.8, -3.15], [-7.35, -2.9]], ELE = [4.1, -14.67];
const seg = (cx) => (a, b) => !cx.some((c) => { let [t0, t1] = [0, 1]; for (const k of [0, 1]) { const d = b[k] - a[k]; if (Math.abs(d) < 1e-9) { if (a[k] < c[k] || a[k] > c[k + 2]) return false; continue; } const [p, q] = [(c[k] - a[k]) / d, (c[k + 2] - a[k]) / d]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } return t0 < t1; });
function analisa(nome, baixos, altos) {
  const vis = seg([...lam, ...altos]);
  const ve = (p) => ELA.some((e) => vis(p, e));
  // alcançável sem cruzar o meio-plano diante dele (x = 4,1; z < -14,67)
  const muro = [4.0, -20, 4.2, -14.6];
  const r = chega(S.caixa, [...lam, corpo, ...baixos, ...altos, muro], [0.5, -16.3]);
  const tudo = chega(S.caixa, [...lam, corpo, ...baixos, ...altos], [0.5, -16.3]);
  let n = 0, v = 0, longe = 0, ex = [];
  for (let x = -9.2; x < 9.2; x += 0.2) for (let z = -19.7; z < -0.3; z += 0.2) { if (!r([x, z])) continue; n++; if (ve([x, z])) { v++; const d = Math.hypot(x - ELE[0], z - ELE[1]); if (d > 3.3) longe++, ex.push([x.toFixed(1), z.toFixed(1)].join()); } }
  let bom = 0, tot = 0; for (let x = ELE[0] - 2.5; x <= ELE[0] + 1.2; x += 0.2) for (let z = ELE[1] - 3.8; z <= ELE[1] - 1.2; z += 0.2) (tot++, vis([x, z], [-7.35, -2.5]) && bom++);
  console.log(nome, { alcanca: n, veem: v, veemLonge: longe, ex: ex.slice(0, 6), vao: Math.round(100 * bom / tot) + '%', saida: tudo([6.5, -0.7]), casas: S.fila.xs.every((x) => tudo([x, -2.87])) });
}
analisa('hoje', [], []);
const F = [-3.5, -6.47, -1.6, -6.33];
const A = [-1.1, -15.05, 2.6, -14.15], B = [-1.5, -14.2, -0.7, -12.0];
analisa('tanque', [A, B], []);
analisa('tanque+fronha', [A, B], [F]);
analisa('fronha', [], [F]);
function caminho(nome, baixos, altos, de, ate) {
  const rs = [...lam, corpo, ...baixos, ...altos]; const vis = seg([...lam, ...altos]); const n = 0.1, W = 190, Hh = 200;
  const ok = (i, j) => { const x = -9.5 + (i + .5) * n, z = -20 + (j + .5) * n; return i > 2 && j > 2 && i < W - 3 && j < Hh - 3 && !rs.some(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) < 0.35); };
  const cel = ([x, z]) => [Math.floor((x + 9.5) / n), Math.floor((z + 20) / n)]; const D = new Map(), P = new Map(); const s = cel(de); const Q = [[0, ...s]]; D.set(s.join(), 0);
  while (Q.length) { Q.sort((a, b) => b[0] - a[0]); const [d, i, j] = Q.pop(); if (d > D.get(`${i},${j}`)) continue; for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) { const [u, v] = [i + a, j + b]; if (!ok(u, v)) continue; const e = d + Math.hypot(a, b); const k = `${u},${v}`; if (e < (D.get(k) ?? 1e9)) D.set(k, e), P.set(k, `${i},${j}`), Q.push([e, u, v]); } }
  let k = cel(ate).join(); let tot = 0, ve = 0, onde = []; while (k && k !== s.join()) { const [i, j] = k.split(',').map(Number); const p = [-9.5 + (i + .5) * n, -20 + (j + .5) * n]; tot++; if (ELA.some((e) => vis(p, e))) ve++, onde.push(p.map((v) => v.toFixed(1)).join()); k = P.get(k); }
  console.log(nome, 'passos', tot, 'de onde ela se vê', ve, onde.filter((_, q) => q % 8 === 0).join(' '));
}
caminho('hoje: porta→saída', [], [], [0.5, -16.6], [6.5, -0.7]);
caminho('tanque', [A, B], [], [0.5, -16.6], [6.5, -0.7]);
caminho('tanque+fronha', [A, B], [F], [0.5, -16.6], [6.5, -0.7]);
