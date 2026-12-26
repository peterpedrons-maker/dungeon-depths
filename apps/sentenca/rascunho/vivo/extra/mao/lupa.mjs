// quadro a quadro: o que roda (ombro, antebraço, pulso) e o que o empurra. node lupa.mjs <cena> <E|D> <t0> <t1>
import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
import { CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/escrivao_cenas.mjs';
const [n, k, a, b] = process.argv.slice(2); const M = await carrega('/home/user/dungeon-depths/apps/sentenca'); await M.preloadScribeRig();
const c = Object.entries(CENAS).find(([x]) => x.includes(n))[1]; const sc = M.makeScribeRig({}); await sc.ready; sc.group.scale.setScalar(c.esc ?? 0.92);
let m; sc.group.traverse((o) => o.isSkinnedMesh && o.name !== 'Chave' && (m ??= o)); const N = k === 'E' ? 'Left' : 'Right'; const B = (x) => m.skeleton.bones.findLast((q) => q.name.endsWith(x));
const os = [N + 'Arm', N + 'ForeArm', N + 'Hand'].map(B); const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }; let ant = null, pa = null;
for (let i = 1; i <= b * 60; i++) { const t = i / 60; c.f(S, t, 1 / 60); sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; sc.animate(1 / 60, t, S.pose); sc.group.updateMatrixWorld(true);
  const Q = os.map((o) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(o.matrixWorld))), P = os.map((o) => sc.group.worldToLocal(new T.Vector3().setFromMatrixPosition(o.matrixWorld)));
  const F = globalThis.__fora?.[k === 'E' ? 0 : 1];
  if (ant && t >= +a) console.log(t.toFixed(3), 'graus/s', Q.map((q, j) => (2 * Math.acos(Math.min(1, Math.abs(q.dot(ant[j])))) * 57.3 * 60).toFixed(0).padStart(5)).join(' '), 'pulso', P[2].toArray().map((v) => v.toFixed(3)).join(' '), 'cot', P[1].toArray().map((v) => v.toFixed(3)).join(' '), 'anda', (P[2].distanceTo(pa) * 60).toFixed(1), F ? 'fora ' + F.map((v) => v.toFixed(3)).join(' ') : '');
  ant = Q; pa = P[2].clone(); }
process.exit(0);
