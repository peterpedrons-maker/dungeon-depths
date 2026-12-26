import { modulo, malhas, pele, desenha, folha } from './banca.mjs';
const m = await modulo(); const V3 = m.THREE.Vector3;
const TOPO = +(process.env.TOPO ?? 2.1), PISO = +(process.env.PISO ?? 1.42), REC = +(process.env.REC ?? 0.36), ESP = 0.2, BEI = 0.07;
export const caixas = () => { const c = 0.288, Y = 1.62, k = 0.075; const C = [[-1.5, 0, -ESP, 1.5, TOPO - 0.07, 0.02, 120], [-1.5, TOPO - 0.07, -ESP - 0.03, 1.5, TOPO, BEI, 140], [-c, Y - c, 0, c, Y + c, 0.041, 135], [-1.5, 0, -2, 1.5, PISO, -ESP, 60], [-1.5, 0, -2.2, 1.5, 5, -2, 40]];
  const o = c + k; for (const s of [-1, 1]) { C.push([s * o - 0.03, Y - o, 0, s * o + 0.03, Y + o, 0.08, 140]); C.push([-o, Y + s * o - 0.03, 0, o, Y + s * o + 0.03, 0.08, 140]); }
  for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 0.17, y = Y + (1 - Math.floor(i / 3)) * 0.17; C.push([x - 0.012, y - 0.012, 0.03, x + 0.012, y + 0.012, 0.043, 40]); } return C; };
const Q = [], rot = [];
const D = new V3(-0.1, -0.97, -0.22).normalize(), G = new V3(0.8, -0.16, 0.58).normalize();
for (const [n, alvo, P] of [
  ['parado', null, { lean: 0.35, headPitch: 0.7 }],
  ['ponto', [0.17, 1.79], { lean: 1, curva: 0.55, tomba: 0.3 }],
  ['linha', [0, 1.62], { lean: 1, curva: 0.95, tomba: 0.35 }]]) {
  const sc = m.makeScribeRig({ dedos: false }); await sc.ready; const x = malhas(sc); const B = Object.fromEntries(x.skeleton.bones.map((b) => [b.name.replace('mixamorig', ''), b])); const w = (k) => B[k].getWorldPosition(new V3());
  const bx = alvo ? alvo[0] + 0.2 : 0; sc.group.position.set(bx, PISO, -REC);
  const pose = { rest: 1, ledgeY: TOPO - PISO, press: REC - ESP - 0.0, parapeito: [TOPO - PISO, REC + BEI], hold: 1, holdAt: [-0.2, 0.98, 0.42], grip: 0.9, headPitch: 0.8, direto: true, ...P };
  if (alvo) { const e = new V3(0, 0, -1).addScaledVector(D, D.z).normalize(); const c = new V3(alvo[0], alvo[1], 0.045).addScaledVector(G, 0.1); const W = c.clone().addScaledVector(D, 0.535 - 0.652).addScaledVector(e, -0.044 + 0.012); pose.holdAt = [W.x - bx, W.y - PISO, W.z + REC]; pose.punho = { dedos: D.toArray(), palma: e.toArray(), peso: 1 }; pose.cadaDedo = [1, 1, 1, 1, 1]; pose.W = W; }
  for (let i = 0; i < 200; i++) sc.animate(1 / 60, 40 + i / 60, pose);
  sc.group.updateMatrixWorld(true);
  const S = w('RightArm'), E = w('RightForeArm'), H = w('RightHand'); const f = (v) => v.toArray().map((q) => q.toFixed(3)).join(',');
  console.log(n, 'ombro', f(S), 'cotovelo', f(E), 'punho', f(H), 'cabeça', f(w('Head')), 'quadril', f(w('Hips')), pose.W ? `falta ${H.distanceTo(pose.W).toFixed(3)} alcance ${(S.distanceTo(pose.W) / 0.545).toFixed(3)}` : '', 'braço', S.distanceTo(E).toFixed(4), E.distanceTo(H).toFixed(4));
  const X = pele(sc, x); const C = caixas();
  for (const [o, a, fv] of [[[-0.3, 1.6, 1.5], [0.1, 1.75, 0], 62], [[0.2, 1.6, 3.2], [0.1, 2.1, 0], 50], [[2.6, 2.2, 0.5], [0.1, 2.1, 0], 45]]) { Q.push(desenha(X, x.geometry, C, o, a, fv, 420, 340)); rot.push(n); }
}
folha(Q, 3, process.env.SAI ?? 'est.png', rot);
