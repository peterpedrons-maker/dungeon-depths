import { calha, fogo, CANALETAS, X, parada, centro } from '/home/user/dungeon-depths/apps/sentenca/src/scene/calhasRegra.js';
import { VEL } from '/home/user/dungeon-depths/apps/sentenca/src/scene/entaoRegra.js';
import { writeFileSync } from 'node:fs';
const rota = (a, b) => { const c = calha(a, b); const l = c.pts.slice(1).map((p, i) => Math.hypot(p.x - c.pts[i].x, p.y - c.pts[i].y, p.z - c.pts[i].z)); const tot = l.reduce((x, y) => x + y, 0); let s = 0; const seg = l.map((d, i) => { const r = { u0: s / tot, u1: (s + d) / tot, k: i === 0 || i === l.length - 1 || Math.abs(c.pts[i + 1].y - c.pts[i].y) < 1e-3 ? 0 : Math.sign(c.pts[i + 1].y - c.pts[i].y), x0: c.pts[i].x, x1: c.pts[i + 1].x }; s += d; return r; }); return { T: c.m / VEL, seg }; };
const ids = [7, 6, 7, 3, 7, 8, 5]; const t0 = fogo(ids, 7);
const luz = []; const vistos = new Set(); ids.slice(0, -1).forEach((a, k) => { const b = ids[k + 1]; luz.push([t0[a], t0[a] + calha(a, b).m / VEL, X[a % 3], X[b % 3]]); });
const frente = CANALETAS.map(([a, b, d]) => [t0[a], t0[a] + d, X[a % 3], X[b % 3], centro(a).z, centro(b).z]);
writeFileSync('rota.json', JSON.stringify({ sobe: rota(7, 6), desce: rota(6, 7), sobe2: rota(8, 5), t0, luz, frente, px: X }));
console.log(t0.map((v) => v.toFixed(2)).join(' '), rota(7, 6).T, rota(8, 5).T);
