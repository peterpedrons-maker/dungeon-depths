import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
import { regua, liga, medeMaos, poeThree } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_mao.mjs';
poeThree(T); const M = await carrega('/home/user/dungeon-depths/apps/sentenca'); await liga(M, T);
const sc = M.makeScribeRig({}); await sc.ready; const R = regua(sc, T);
for (const l of R.lados) { const w = new T.Quaternion(); console.log(l.l, 'D', l.D.toArray().map(x=>+x.toFixed(2)), 'E1', l.E1.toArray().map(x=>+x.toFixed(2)), 'G', l.G.toArray().map(x=>+x.toFixed(2)), 'q0', !!l.hand.userData.q0, l.hand.name); }
for (let i = 0; i < 40; i++) { sc.animate(1/60, i/60, {}); } sc.group.updateMatrixWorld(true);
console.log(medeMaos(R, T).map((m) => [m.dobra, m.lado, m.giro].map(x=>+x.toFixed(1))));
// a verdade, tirada dos nos dos dedos: dedos = pulso->medio; polegar/indicador contra mindinho
let m; sc.group.traverse((o) => o.isSkinnedMesh && o.name !== 'Chave' && (m ??= o)); const P = (n) => new T.Vector3().setFromMatrixPosition(m.skeleton.bones.findLast((b) => b.name.endsWith(n)).matrixWorld);
for (const [L, N] of [['L','Left'],['R','Right']]) { const w = P(N+'Hand'), e = P(N+'ForeArm'), s = P(N+'Arm'); const F = w.clone().sub(e).normalize(), d = P(`mao_${L}_10`).sub(w).normalize(), g = P(`mao_${L}_00`).sub(P(`mao_${L}_30`)).normalize(); const t = s.sub(e); t.addScaledVector(F, -t.dot(F)).normalize(); console.log(L, 'dedos', d.toArray().map(x=>x.toFixed(2)), 'F', F.toArray().map(x=>x.toFixed(2)), 'ang dedos/F', (d.angleTo(F)*57.3).toFixed(1), 'polegar', g.toArray().map(x=>x.toFixed(2)), 'polegar/ombro', (g.angleTo(t)*57.3).toFixed(0)); }
process.exit(0);
