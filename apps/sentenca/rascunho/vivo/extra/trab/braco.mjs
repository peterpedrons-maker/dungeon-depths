import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/'); const F = 60;
const sc = m.makeScribeRig(); await sc.ready; sc.group.scale.setScalar(.92); const p = sc.tecido(); const f = (a) => [...a].map((v) => v.toFixed(2).padStart(5)).join(' ');
for (let i = 1; i <= 6 * F; i++) { const t = i / F; const P = t < 4 ? { lean: 1, rest: 1, press: .2, ledgeY: .75, write: 1, writeAt: [-.08, .86, .62], headPitch: .25 } : { lean: 0, press: .2 }; sc.animate(1 / F, t, P);
  if (t > 3.95 && t < 5 && i % 4 === 0) { const o = []; for (let l = 0; l < 2; l++) { const s = p.S[l]; let q = [0, 0, 0], x = [0, 0, 0]; for (let k = (s.M - 1) * s.N * 3; k < s.M * s.N * 3; k += 3) for (let c = 0; c < 3; c++) (q[c] += s.k[k + c] / s.N), (x[c] += s.x[k + c] / s.N); o.push(`cot ${f(p.ante[l].a)} pulso ${f(p.ante[l].b)} quer ${f(q)} boca ${f(x)}`); } console.log(t.toFixed(2), o.join(' || ')); } }
