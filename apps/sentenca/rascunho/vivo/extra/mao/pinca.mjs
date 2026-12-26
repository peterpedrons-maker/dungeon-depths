import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs'; import { CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/escrivao_cenas.mjs';
const M = await carrega('/home/user/dungeon-depths/apps/sentenca'); await M.preloadScribeRig?.(); const c = Object.entries(CENAS).find(([x]) => x.startsWith('A nota'))[1]; const sc = M.makeScribeRig({}); await sc.ready; sc.group.scale.setScalar(0.92); let m; sc.group.traverse((o) => o.isSkinnedMesh && o.name !== 'Chave' && (m ??= o));
const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }; if (process.argv[2]) console.log(m.skeleton.bones.map((b) => b.name).filter((n) => /mao_R|Hand/.test(n)).join(' '));
for (let i = 1; i <= 60 * 6; i++) { const t = i / 60; c.f(S, t, 1 / 60); sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; sc.animate(1 / 60, t, S.pose); if (i % 90) continue; sc.group.updateMatrixWorld(true);
  const p = (o) => { const v = new sc.group.position.constructor().setFromMatrixPosition(o.matrixWorld); const h = new sc.group.position.constructor(); sc.hand.getWorldPosition(h); return v.sub(h).toArray().map((x) => (x * 1000).toFixed(0)).join(','); };
  const pi = sc.pinca?.(); console.log(t, 'yaw', S.yaw, S.pose.maos.D?.forma, 'mm a contar da âncora:', m.skeleton.bones.filter((b) => /mao_R_/.test(b.name)).map((b) => b.name.slice(6) + ' ' + p(b)).join(' | ')); }
process.exit(0);
