// a cena inteira no Node: node cena.mjs <saida.png> <primeira 0/1> <px> <py> instantes...
import { modulo, malhas, pele, desenha, folha, R } from './banca.mjs';
const m = await modulo(`export { elaNaMureta, BEIRAL } from '${R}/src/scene/rooms/maoDela';`); const { THREE: T, elaNaMureta } = m;
const [sai, pri, px, py, ...ts] = process.argv.slice(2); const g = new T.Group(); const Y = 2.1; let passos = 0;
const L = { z: 0.02, topo: Y, x: 0.15, x0: -6, x1: 6, pisa: () => passos++ }; const e = elaNaMureta(g, L); await e.rig.ready; const x = malhas(e.rig); const cx = +(process.env.CX ?? +px - 0.17), cy = +(process.env.CY ?? 1.62);
const s = 0.17, cc = 0.288, o = cc + 0.075; const C = [[-6, 0, -0.17, 6, Y - 0.06, 0.02, 120], [-6, Y - 0.06, -0.19, 6, Y, 0.07, 145], [-6, Y - 0.1, -0.1, 6, Y - 0.06, 0.045, 135], [cx - cc, cy - cc, 0, cx + cc, cy + cc, 0.041, 135], [-6, 0, -4, 6, Y - 0.75, -0.17, 60], [-6, 0, -4.4, 6, 5, -4.2, 40]];
for (const q of [-1, 1]) { C.push([cx + q * o - 0.03, cy - o, 0, cx + q * o + 0.03, cy + o, 0.08, 145]); C.push([cx - o, cy + q * o - 0.03, 0, cx + o, cy + q * o + 0.03, 0.08, 145]); }
for (let i = 0; i < 9; i++) C.push([cx + ((i % 3) - 1) * s - 0.012, cy + (1 - Math.floor(i / 3)) * s - 0.012, 0.03, cx + ((i % 3) - 1) * s + 0.012, cy + (1 - Math.floor(i / 3)) * s + 0.012, 0.043, 40]);
const olho = new T.Vector3(cx - 0.1, 1.55, +(process.env.OZ ?? 1.5)); const Q = [], rot = [], tab = []; const F = 60; let prox = 0;
for (let i = 0; i < 120; i++) e.move(1 / F, 38 + i / F, olho);
const lados = (process.env.CAM ?? 'jog,lado').split(','); const W = +(process.env.W ?? 420), H = +(process.env.H ?? 330);
if (process.env.VEM) { e.cena.vem(new T.Vector3(+px, +py, 0.044)); for (let i = 0; i < +process.env.VEM * F; i++) e.move(1 / F, 40 + i / F, olho); }
let fim = 0; let t = 0; if (pri !== '-') e.cena.fecha(new T.Vector3(+px, +py, 0.044), pri === '1', { apaga() {}, fala() {} }, () => (fim = t)); let pior = 0, dentro = 0; const mm = [9, 0, 9, 0];
const maxT = Math.max(...ts.map(Number)); const bs = x.skeleton.bones;
while (t < maxT + 1e-6) {
  t += 1 / F; e.move(1 / F, 42 + t, olho); const M = e.mede(); mm[0] = Math.min(mm[0], M.braco); mm[1] = Math.max(mm[1], M.braco); mm[2] = Math.min(mm[2], M.ante); mm[3] = Math.max(mm[3], M.ante);
  if (prox < ts.length && t >= +ts[prox]) { prox++; e.rig.group.updateMatrixWorld(true); const X = pele(e.rig, x); const E = e.estado();
    // quanto da mão e da manga está dentro da pedra
    let dn = 0, dz = 0; const si = x.geometry.attributes.skinIndex; const cam = (x.geometry.attributes._camada ?? x.geometry.attributes._CAMADA).array; for (let i = 0; i < X.length / 3; i++) { const [a, b2, c] = [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]; const alvo = b2 < Y - 0.1 && c > -0.15 ? 0.02 - c : b2 < Y && c > -0.17 ? Math.min(0.07 - c, Y - b2) : -1; if (alvo > 0.01) { dn++; dz = Math.max(dz, alvo); } }
    console.log(`t=${t.toFixed(2)} x=${E.x} desce=${E.desce} braço=${E.braco} | ombro–cotovelo ${M.braco.toFixed(4)} cotovelo–punho ${M.ante.toFixed(4)} | punho falta ${M.falta.toFixed(3)} afasta ${E.afasta} ombro ${M.ombro.map((v) => v.toFixed(2))} cot ${M.cotovelo.map((v) => v.toFixed(2))} pu ${M.punho.map((v) => v.toFixed(2))} | na pedra ${dn} pts ${(dz * 100).toFixed(1)}cm`);
    const ex = []; e.rig.group.parent.updateMatrixWorld(true); g.traverse((o2) => { if (!o2.isMesh || o2.isSkinnedMesh || !o2.geometry.index || o2.geometry.type.startsWith('Plane')) return; let v = o2, vis = true, daE = false; while (v) { vis &&= v.visible; daE ||= v === e.rig.group; v = v.parent; } if (!vis || daE) return; const p = o2.geometry.attributes.position, ix = o2.geometry.index; const cor = o2.material.color ? [o2.material.color.r, o2.material.color.g, o2.material.color.b].map((v2) => Math.min(255, 60 + v2 * 195)) : [255, 255, 255]; for (let i = 0; i < ix.count; i += 3) ex.push([[0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(p, ix.getX(i + k)).applyMatrix4(o2.matrixWorld).toArray()), cor]); });
    for (const l of lados) { const cam = { jog: [[cx - 0.1, 1.6, +(process.env.OZ ?? 1.5)], [cx + 0.15, 1.8, 0], 62], lado: [[cx + 3, 2.3, 1.1], [cx + 0.1, 2.1, 0], 42], esq: [[cx - 2.6, 2.1, 0.9], [cx + 0.1, 2.0, 0], 42], longe: [[cx - 0.6, 1.6, 4.2], [cx + 0.1, 2.0, 0], 60], perto: [[cx - 0.2, 1.6, 0.95], [cx + 0.1, 1.75, 0], 50] }[l]; Q.push(desenha(X, x.geometry, C, ...cam, W, H, ex)); rot.push(`${t.toFixed(2)} s`); }
  }
}
console.log(`EM TODOS OS QUADROS: ombro–cotovelo ${mm[0].toFixed(5)}..${mm[1].toFixed(5)}; cotovelo–punho ${mm[2].toFixed(5)}..${mm[3].toFixed(5)}; passos ${passos}; fim ${fim.toFixed(2)}`);
folha(Q, +(process.env.COLS ?? 4), sai, rot);
