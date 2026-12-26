import { modulo, malhas, pele, desenha, folha } from './banca.mjs';
const m = await modulo(); const sc = m.makeScribeRig(); await sc.ready; const x = malhas(sc);
const B = Object.fromEntries(x.skeleton.bones.map((b) => [b.name.replace('mixamorig', ''), b])); const V = new x.position.constructor();
const w = (n) => { B[n].getWorldPosition(V); return [V.x, V.y, V.z]; }, d = (a, b) => Math.hypot(...w(a).map((v, i) => v - w(b)[i]));
console.log(Object.keys(B).filter((k) => /Right|Spine|Hips|Neck|Head/.test(k)).join(' '));
const Q = [], rot = [];
for (const [n, p] of [['pé', {}], ['lean .35', { lean: 0.35, rest: 1, ledgeY: 0.8, press: 0.16 }], ['lean 1', { lean: 1, rest: 1, ledgeY: 0.8, press: 0.16 }], ['lean1 mão', { lean: 1, rest: 1, ledgeY: 0.8, press: 0.16, hold: 1, holdAt: [-0.16, 0.2, 0.75] }]]) {
  sc.group.position.set(0, 0, 0); for (let i = 0; i < 240; i++) sc.animate(1 / 60, 40 + i / 60, p);
  sc.group.updateMatrixWorld(true);
  console.log(n, ...['Hips', 'Spine', 'Spine2', 'Neck', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1', 'LeftHand'].map((k) => `${k} ${w(k).map((v) => v.toFixed(3))};`), 'braço', d('RightArm', 'RightForeArm').toFixed(4), 'ante', d('RightForeArm', 'RightHand').toFixed(4), 'mão', d('RightHand', 'RightHandIndex1').toFixed(4), d('RightHand', 'RightHandIndex4').toFixed(4));
  const X = pele(sc, x); for (const [o, a] of [[[0.3, 1.2, 3], [0, 1.1, 0]], [[3, 1.2, 0.5], [0, 1.1, 0.2]]]) { Q.push(desenha(X, x.geometry, [], o, a, 45, 360, 360)); rot.push(n); }
}
folha(Q, 4, 'mede.png', rot);
