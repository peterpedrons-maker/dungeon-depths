import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
const m = await carrega('/home/user/dungeon-depths/apps/sentenca/'); const F = 60, semB = process.argv[2] === 'semb';
const su = (u) => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));
const sc = m.makeScribeRig(); await sc.ready; sc.group.scale.setScalar(.92); let x = 0, y = 0, z = 0, yaw = 0, t = 0; const p = sc.tecido();
for (let i = 1; i <= 14 * F; i++) { t = i / F; const P = {}; const T0 = 1, T1 = 4;
  if (t > T0 && t < T1 + 1.7) { const w = t < T1 ? Math.min(1, (t - T0) / 1.5) : Math.max(0, 1 - (t - T1) / 1.4); const u = su(w); P.sit = u; y = (0.42 - 0.78 * .92) * u; z = -0.67 * su(Math.min(1, w * 1.25)); P.hold = P.rest = 1; P.holdAt = [-.17, 1.12, .4]; P.restAt = [.17, 1.12, .4]; if (!semB) P.banco = [0.42, -0.34 - z]; }
  if (t > T1 + 1.7) { z += 0.8 / F; P.walk = 0.8; y = 0; }
  sc.group.position.set(x, y, z); sc.animate(1 / F, t, P); if (i % 30 === 0) { const A = p.folhas[0], B = p.folhas[1]; const mm = (f, r) => { let a = 9, b = -9; for (let k = r * f.N * 3; k < (r + 1) * f.N * 3; k += 3) { a = Math.min(a, f.x[k + 1]); b = Math.max(b, f.x[k + 1]); } return a.toFixed(2) + '..' + b.toFixed(2); }; console.log(t.toFixed(1), 'y', y.toFixed(2), 'A barra', mm(A, 7), 'B', mm(B, 5), 'A cinto', mm(A, 0), 'colo', p.colo.toFixed(3), 'onde', p.onde.banco.toFixed(1)); } }
