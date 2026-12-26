// medidas do modelo: a mão velha, a cabeça, os ossos
import { modulo, malhas, pele, R } from '../mao8/banca.mjs';
const M = await modulo(); const g = await M.preloadScribeRig(); g.scene.updateMatrixWorld(true);
const T = M.THREE; let m = null; g.scene.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') m ??= o; });
const N = m.geometry.attributes.position.count; console.log('verts', N, 'tris', m.geometry.index.count / 3, Object.keys(m.geometry.attributes), m.geometry.index.array.constructor.name);
const B = Object.fromEntries(m.skeleton.bones.map((b) => [b.name.replace('mixamorig', ''), b])); console.log(Object.keys(B).join(' '));
const cam = m.geometry.attributes._camada; const si = m.geometry.attributes.skinIndex; const V = new T.Vector3();
for (const l of ['L', 'R']) { const [O, D, E1, E2] = m.userData.braco[l].map((q) => new T.Vector3(...q)); console.log(l, O, D, E1, E2);
  const H = l === 'L' ? 'Left' : 'Right'; for (const b of ['Arm', 'ForeArm', 'Hand', 'HandIndex1', 'HandIndex2', 'HandIndex3']) { const o = B[H + b]; if (!o) continue; V.setFromMatrixPosition(o.matrixWorld).sub(O); console.log(H + b, V.dot(D).toFixed(4), V.dot(E1).toFixed(4), V.dot(E2).toFixed(4)); }
  const P = []; for (let i = 0; i < N; i++) { if (cam.getX(i) > -3.5) continue; m.getVertexPosition(i, V).applyMatrix4(m.matrixWorld).sub(O); const a = V.dot(D); if (a < 0.3 || a > 1) continue; if (Math.abs(V.dot(E2)) > 0.3) continue; P.push([a, V.dot(E1), V.dot(E2)]); }
  const mm = [0, 1, 2].map((k) => [Math.min(...P.map((p) => p[k])), Math.max(...P.map((p) => p[k]))].map((v) => v.toFixed(3))); console.log('mao', P.length, JSON.stringify(mm));
  const pol = P.filter((p) => p[2] < -0.07 || p[2] > 0.07); console.log('f fora', JSON.stringify([Math.min(...pol.map((p) => p[2])), Math.max(...pol.map((p) => p[2]))])); }
let y0 = 9, y1 = 0; for (let i = 0; i < N; i++) { const c = cam.getX(i); if (c < 7 || c > 7.9) continue; m.getVertexPosition(i, V).applyMatrix4(m.matrixWorld); y0 = Math.min(y0, V.y); y1 = Math.max(y1, V.y); } console.log('capuz', y0, y1, 'Head', V.setFromMatrixPosition(B.Head.matrixWorld).y);
console.log([...new Set(cam.array)].join(' '));
process.exit(0);
