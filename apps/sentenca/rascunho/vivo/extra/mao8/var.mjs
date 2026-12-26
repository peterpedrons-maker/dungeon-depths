import { modulo, malhas, pele, desenha, folha } from './banca.mjs';
const m = await modulo(); const V3 = m.THREE.Vector3; const ESP = 0.2, BEI = 0.07;
const caixas = (TOPO, PISO) => { const c = 0.288, Y = 1.62, k = 0.075; const C = [[-1.5, 0, -ESP, 1.5, TOPO - 0.07, 0.02, 120], [-1.5, TOPO - 0.07, -ESP - 0.03, 1.5, TOPO, BEI, 140], [-c, Y - c, 0, c, Y + c, 0.041, 135], [-1.5, 0, -2, 1.5, PISO, -ESP, 60], [-1.5, 0, -2.2, 1.5, 5, -2, 40]];
  const o = c + k; for (const s of [-1, 1]) { C.push([s * o - 0.03, Y - o, 0, s * o + 0.03, Y + o, 0.08, 140]); C.push([-o, Y + s * o - 0.03, 0, o, Y + s * o + 0.03, 0.08, 140]); }
  for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 0.17, y = Y + (1 - Math.floor(i / 3)) * 0.17; C.push([x - 0.012, y - 0.012, 0.03, x + 0.012, y + 0.012, 0.043, 40]); } return C; };
const Q = [], rot = [];
export async function faz(n, V) {
  const { TOPO, PISO, REC, dx, yaw = 0, alvo, P, D: D0, cam = [[[-0.35, 1.6, 1.6], [0.15, 1.85, 0], 62], [[2.6, 2.2, 0.5], [0.1, 2.1, 0], 45]] } = V;
  const D = new V3(...D0).normalize(), G = new V3(0.8, -0.16, 0.58).normalize();
  const sc = m.makeScribeRig({ dedos: true }); await sc.ready; const x = malhas(sc); const B = Object.fromEntries(x.skeleton.bones.map((b) => [b.name.replace('mixamorig', ''), b])); const w = (k) => B[k].getWorldPosition(new V3());
  const bx = alvo[0] + dx; sc.group.position.set(bx, PISO, -REC); sc.group.rotation.y = yaw; const loc = (v) => v.clone().applyAxisAngle(new V3(0, 1, 0), -yaw);
  const pose = { rest: 1, ledgeY: TOPO - PISO, press: REC - ESP, parapeito: [TOPO - PISO, REC + BEI], grip: 0.9, direto: true, hold: 1, ...P };
  const e = new V3(0, 0, -1).addScaledVector(D, D.z).normalize(); const c = new V3(alvo[0], alvo[1], 0.045).addScaledVector(G, 0.1); const W = c.clone().addScaledVector(D, 0.535 - 0.652).addScaledVector(e, -0.044 + 0.012);
  pose.holdAt = loc(W.clone().sub(sc.group.position)).toArray(); pose.punho = { dedos: loc(D).toArray(), palma: loc(e).toArray(), peso: 1 }; pose.cadaDedo = [1, 1, 1, 1, 1];
  for (let i = 0; i < 160; i++) sc.animate(1 / 60, 40 + i / 60, pose);
  sc.group.updateMatrixWorld(true); const S = w('RightArm'), H = w('RightHand'); const f = (v) => v.toArray().map((q) => q.toFixed(2)).join(',');
  console.log(n, 'ombro', f(S), 'cot', f(w('RightForeArm')), 'punho', f(H), 'cab', f(w('Head')), 'quadril', f(w('Hips')), `falta ${H.distanceTo(W).toFixed(3)} alc ${(S.distanceTo(W) / 0.545).toFixed(2)}`);
  const X = pele(sc, x); const C = caixas(TOPO, PISO); for (const [o, a, fv] of cam) { Q.push(desenha(X, x.geometry, C, o, a, fv, 420, 330)); rot.push(n); }
}
const L = (await import(process.argv[2])).default; for (const [n, v] of L) await faz(n, v);
folha(Q, 4, process.argv[3], rot);
