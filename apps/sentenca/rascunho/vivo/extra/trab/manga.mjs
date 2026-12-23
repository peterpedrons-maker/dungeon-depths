import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/'); const F = 60;
const roda = async (nome, dur, f, ver) => { const sc = m.makeScribeRig(); await sc.ready; sc.group.scale.setScalar(.92); const p = sc.tecido(); let M = [0, 0], q = [0, 0]; const S = {x:0,z:0,yaw:0};
  for (let i = 1; i <= dur * F; i++) { const t = i / F; const P = f(t, S) ?? {}; sc.group.position.set(S.x, 0, S.z); sc.group.rotation.y = S.yaw; sc.animate(1 / F, t, P); if (t < .3) continue; const l2 = [];
    for (let l = 0; l < 2; l++) { const s = p.folhas[3 + l] ?? p.folhas.filter((w) => w !== p.A && w !== p.B && w !== p.C)[l]; let d = 0; const o = (s.M - 1) * s.N * 3; for (let k = o; k < o + s.N * 3; k += 3) d = Math.max(d, Math.hypot(s.x[k] - s.k[k], s.x[k + 1] - s.k[k + 1], s.x[k + 2] - s.k[k + 2])); l2.push(d); if (d > M[l]) (M[l] = d), (q[l] = t); }
    if (ver && t > ver[0] && t < ver[1] && i % 4 === 0) console.log(t.toFixed(2), l2.map((v) => v.toFixed(3)).join(' ')); }
  console.log(nome, 'boca longe do que quer:', M.map((v, l) => v.toFixed(3) + ' em ' + q[l].toFixed(2)).join('  ')); };
await roda('parado', 3, () => ({}));
await roda('andar', 5, (t, S) => { S.z += .8 / F; return { walk: .8 }; });
await roda('virar', 5, (t, S) => { S.yaw = 4 * Math.min(1, t / 2); });
await roda('estender', 5, (t) => ({ hold: t > 1 && t < 4 ? 1 : 0, holdAt: [-.17, 1.12, .4] }));
await roda('escrever em pe', 5, (t) => ({ lean: .08, write: 1, writeAt: [-.25 + .12 * (Math.floor(t / .95) % 5), 1.5, .42] }));
await roda('joga', 5, (t) => ({ lean: 1.05, rest: 1, press: .11, hold: t > 1 && t < 4 ? 1 : 0, holdAt: [-.5, 1.4, 1.25] }));
await roda('mesa', 7, (t) => t < 4 ? { lean: 1, rest: 1, press: .2, ledgeY: .75, write: 1, writeAt: [-.08, .86, .62], headPitch: .25 } : { lean: 0, press: .2 }, [4, 5.4]);
